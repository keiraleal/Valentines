import { Scene } from 'phaser';
import { PIXEL_SCALE, CHAR_SCALE } from '../constants';

export class Level2 extends Scene
{
    constructor ()
    {
        super('Level2');
        this.player = null;
        this.cursors = null;
        this.platforms = null;
        this.flowers = null;
        this.facingRight = true;
        this.introPlaying = true;
        this.score = 0;
        this.scoreText = null;
        this.flowerTimer = null;
        this.flowersNeeded = 9;
        this.exitPortal = null;
        this.exitPortalZone = null;
        this.transitioning = false;
    }

    create ()
    {
        // Different sky color for level 2
        this.cameras.main.setBackgroundColor(0xFFB347);

        // Clouds
        this.add.image(200, 90, 'cloud').setAlpha(0.5).setScale(PIXEL_SCALE);
        this.add.image(600, 130, 'cloud').setAlpha(0.4).setScale(PIXEL_SCALE);
        this.add.image(900, 70, 'cloud').setAlpha(0.6).setScale(PIXEL_SCALE);

        // Create ground - static physics group
        this.platforms = this.physics.add.staticGroup();

        // Flat ground across the bottom (tile at PIXEL_SCALE)
        const tileW = 16 * PIXEL_SCALE; // 16px texture → 64px on screen
        for (let x = 0; x < 1024; x += tileW) {
            this.platforms.create(x + tileW / 2, 740, 'ground').setScale(PIXEL_SCALE).refreshBody();
        }

        // Create the player off-screen to the left
        this.player = this.physics.add.sprite(-30, 620, 'player');
        this.player.setScale(CHAR_SCALE);
        this.player.setFlipX(true); // art faces left; flip to face right
        this.player.setBounce(0.15);
        this.player.setCollideWorldBounds(false);
        this.player.setDragX(600);

        // Falling flowers group (dynamic physics)
        this.flowers = this.physics.add.group();

        // Colliders
        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.flowers, this.platforms);
        this.physics.add.overlap(this.player, this.flowers, this.collectFlower, null, this);

        // Keyboard input
        this.cursors = this.input.keyboard.createCursorKeys();

        // Score display
        this.score = 0;
        this.scoreText = this.add.text(20, 20, 'Flowers: 0 / 9', {
            fontFamily: 'Arial Black',
            fontSize: 28,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 6
        });

        // --- Portal intro animation ---
        this.introPlaying = true;
        this.exitPortal = null;
        this.exitPortalZone = null;
        this.transitioning = false;

        const portal = this.add.image(80, 660, 'portal');
        portal.setScale(0, PIXEL_SCALE);
        portal.setAlpha(0);
        portal.setDepth(10);

        const portalGlow = this.tweens.add({
            targets: portal,
            angle: 360,
            duration: 2000,
            repeat: -1
        });

        // 1. Portal opens
        this.tweens.add({
            targets: portal,
            scaleX: PIXEL_SCALE,
            scaleY: PIXEL_SCALE,
            alpha: 1,
            duration: 500,
            ease: 'Back.easeOut',
            onComplete: () => {
                // 2. Player walks out
                this.player.setPosition(80, 620);
                this.player.setAlpha(0);
                this.player.setVelocity(0, 0);

                this.tweens.add({
                    targets: this.player,
                    alpha: 1,
                    duration: 300
                });

                this.tweens.add({
                    targets: this.player,
                    x: 200,
                    duration: 800,
                    ease: 'Sine.easeOut',
                    onComplete: () => {
                        // 3. Portal closes
                        this.tweens.add({
                            targets: portal,
                            scaleX: 0,
                            scaleY: 0,
                            alpha: 0,
                            duration: 400,
                            ease: 'Back.easeIn',
                            onComplete: () => {
                                portalGlow.stop();
                                portal.destroy();

                                this.introPlaying = false;
                                this.player.setCollideWorldBounds(true);

                                // Start dropping flowers
                                this.startFlowerRain();
                            }
                        });
                    }
                });
            }
        });
    }

    startFlowerRain ()
    {
        // Drop a flower every 1–2 seconds from a random x position
        this.flowerTimer = this.time.addEvent({
            delay: 1200,
            callback: this.dropFlower,
            callbackScope: this,
            loop: true
        });

        // Drop the first one immediately
        this.dropFlower();
    }

    dropFlower ()
    {
        // Don't drop more if we already have enough on screen or the player is done
        if (this.score >= this.flowersNeeded) return;

        const x = Phaser.Math.Between(60, 964);
        const flower = this.flowers.create(x, -20, 'flower');
        flower.setScale(PIXEL_SCALE);
        flower.setVelocityY(Phaser.Math.Between(100, 200));
        flower.setVelocityX(Phaser.Math.Between(-30, 30));
        flower.setBounceY(0.3);
        flower.setGravityY(-500); // slow the fall (world gravity is 800, net ~300)

        // Gentle spin as it falls
        this.tweens.add({
            targets: flower,
            angle: Phaser.Math.Between(-180, 180),
            duration: 2000,
            ease: 'Sine.easeInOut'
        });

        // Destroy if it sits on the ground too long (5 seconds)
        this.time.delayedCall(7000, () => {
            if (flower && flower.active) {
                this.tweens.add({
                    targets: flower,
                    alpha: 0,
                    duration: 300,
                    onComplete: () => { flower.destroy(); }
                });
            }
        });
    }

    collectFlower (player, flower)
    {
        if (!flower.active) return; // guard against double-fire

        // Sparkle effect
        const particles = this.add.particles(flower.x, flower.y, 'flower', {
            speed: { min: 50, max: 150 },
            scale: { start: 0.4, end: 0 },
            lifespan: 500,
            quantity: 6,
            emitting: false
        });
        particles.explode();

        flower.destroy();

        this.score += 1;
        this.scoreText.setText('Flowers: ' + this.score + ' / ' + this.flowersNeeded);

        // All flowers caught!
        if (this.score >= this.flowersNeeded) {
            if (this.flowerTimer) {
                this.flowerTimer.remove();
            }
            // Clear any remaining flowers
            this.flowers.clear(true, true);

            // Spawn exit portal after a moment
            this.time.delayedCall(800, () => {
                this.spawnExitPortal();
            });
        }
    }

    spawnExitPortal ()
    {
        this.exitPortal = this.add.image(944, 660, 'portal');
        this.exitPortal.setScale(0, PIXEL_SCALE);
        this.exitPortal.setAlpha(0);
        this.exitPortal.setDepth(10);

        this.tweens.add({
            targets: this.exitPortal,
            angle: 360,
            duration: 2000,
            repeat: -1
        });

        this.tweens.add({
            targets: this.exitPortal,
            scaleX: PIXEL_SCALE,
            scaleY: PIXEL_SCALE,
            alpha: 1,
            duration: 500,
            ease: 'Back.easeOut',
            onComplete: () => {
                this.exitPortalZone = this.add.zone(944, 660, 40, 80);
                this.physics.add.existing(this.exitPortalZone, true);
                this.physics.add.overlap(this.player, this.exitPortalZone, this.enterExitPortal, null, this);
            }
        });

    }

    enterExitPortal ()
    {
        if (this.transitioning) return;
        this.transitioning = true;
        this.introPlaying = true;
        this.player.setVelocity(0, 0);
        this.player.body.setAllowGravity(false);

        this.tweens.add({
            targets: this.player,
            x: 944,
            alpha: 0,
            duration: 500,
            ease: 'Sine.easeIn',
            onComplete: () => {
                this.tweens.add({
                    targets: this.exitPortal,
                    scaleX: 0,
                    scaleY: 0,
                    alpha: 0,
                    duration: 400,
                    ease: 'Back.easeIn',
                    onComplete: () => {
                        this.scene.start('Level3');
                    }
                });
            }
        });
    }

    update ()
    {
        if (!this.player || !this.cursors) return;
        if (this.introPlaying) return;

        const onGround = this.player.body.touching.down;
        const speed = 250;

        if (this.cursors.left.isDown) {
            this.player.setVelocityX(-speed);
            if (this.facingRight) {
                this.player.setFlipX(false); // art faces left natively
                this.facingRight = false;
            }
        } else if (this.cursors.right.isDown) {
            this.player.setVelocityX(speed);
            if (!this.facingRight) {
                this.player.setFlipX(true); // flip to face right
                this.facingRight = true;
            }
        }

        if (this.cursors.up.isDown && onGround) {
            this.player.setVelocityY(-500);
        }
    }
}
