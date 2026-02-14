import { Scene } from 'phaser';
import { PIXEL_SCALE, CHAR_SCALE } from '../constants';

export class Level3 extends Scene
{
    constructor ()
    {
        super('Level3');
        this.player = null;
        this.cursors = null;
        this.bunnies = null;
        this.facingRight = true;
        this.introPlaying = true;
        this.transitioning = false;
        this.score = 0;
        this.totalBunnies = 18;
        this.scoreText = null;
        this.exitPortal = null;
        this.exitPortalZone = null;
    }

    create ()
    {
        // Top-down view — disable gravity
        this.physics.world.gravity.y = 0;

        // Grass-green background
        this.cameras.main.setBackgroundColor(0x5a9c4f);

        // Draw the ground
        this.drawGround();

        // Place 18 bunnies around the field
        this.bunnies = this.physics.add.staticGroup();
        this.placeBunnies();

        // Create the player off-screen at the bottom
        this.player = this.physics.add.sprite(512, 820, 'player');
        this.player.setScale(CHAR_SCALE);
        this.player.setFlipX(true); // art faces left; flip to face right
        this.player.setCollideWorldBounds(false);
        this.player.setDragX(800);
        this.player.setDragY(800);
        this.player.setDepth(5);

        // Overlap with bunnies
        this.physics.add.overlap(this.player, this.bunnies, this.giveBunnyFlower, null, this);

        // Keyboard input
        this.cursors = this.input.keyboard.createCursorKeys();

        // Score
        this.score = 0;
        this.scoreText = this.add.text(20, 20, 'Bunnies: 0 / 18', {
            fontFamily: 'Arial Black',
            fontSize: 28,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 6
        }).setDepth(10);

        // Reset state
        this.introPlaying = true;
        this.transitioning = false;
        this.exitPortal = null;
        this.exitPortalZone = null;

        // --- Portal intro from the BOTTOM ---
        const portal = this.add.image(512, 720, 'portal');
        portal.setScale(0, PIXEL_SCALE);
        portal.setAlpha(0);
        portal.setDepth(10);
        portal.setAngle(90); // Rotate portal sideways for bottom entry

        const portalGlow = this.tweens.add({
            targets: portal,
            angle: 450, // 90 + 360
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
                // 2. Player walks up out of the portal
                this.player.setPosition(512, 720);
                this.player.setAlpha(0);
                this.player.setVelocity(0, 0);

                this.tweens.add({
                    targets: this.player,
                    alpha: 1,
                    duration: 300
                });

                this.tweens.add({
                    targets: this.player,
                    y: 600,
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
                            }
                        });
                    }
                });
            }
        });
    }

    placeBunnies ()
    {
        // 18 positions spread around the field
        const positions = [
            // Top area
            { x: 120, y: 100 }, { x: 350, y: 80 }, { x: 580, y: 110 },
            { x: 800, y: 90 }, { x: 940, y: 140 },
            // Upper-mid
            { x: 80, y: 250 }, { x: 300, y: 220 }, { x: 700, y: 260 },
            { x: 920, y: 300 },
            // Mid
            { x: 160, y: 400 }, { x: 500, y: 380 }, { x: 850, y: 420 },
            // Lower-mid
            { x: 100, y: 530 }, { x: 400, y: 550 }, { x: 650, y: 510 },
            { x: 900, y: 560 },
            // Bottom area
            { x: 250, y: 660 }, { x: 750, y: 670 },
        ];

        positions.forEach(pos => {
            const bunny = this.bunnies.create(pos.x, pos.y, 'bunny');
            bunny.setScale(PIXEL_SCALE);
            bunny.setFlipX(true);
            bunny.setDepth(3);
            bunny.refreshBody();
            bunny.setData('fed', false);

            // Idle bobbing
            this.tweens.add({
                targets: bunny,
                y: pos.y - 4,
                duration: 800 + Math.random() * 600,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });
    }

    giveBunnyFlower (player, bunny)
    {
        if (bunny.getData('fed')) return;
        bunny.setData('fed', true);

        // Flower giving effect — flower flies from player to bunny
        const flowerGift = this.add.image(player.x, player.y, 'flower');
        flowerGift.setScale(PIXEL_SCALE * 0.5);
        flowerGift.setDepth(8);

        this.tweens.add({
            targets: flowerGift,
            x: bunny.x,
            y: bunny.y,
            scale: PIXEL_SCALE * 0.25,
            duration: 300,
            ease: 'Quad.easeOut',
            onComplete: () => {
                flowerGift.destroy();

                // Swap to happy bunny texture
                bunny.setTexture('bunny_happy');
                bunny.setFlipX(true);

                // Little heart burst
                const particles = this.add.particles(bunny.x, bunny.y - 10, 'flower', {
                    speed: { min: 30, max: 80 },
                    scale: { start: 0.3, end: 0 },
                    lifespan: 400,
                    quantity: 4,
                    emitting: false
                });
                particles.explode();

                // Happy bounce
                this.tweens.add({
                    targets: bunny,
                    scaleY: PIXEL_SCALE + 0.4,
                    duration: 150,
                    yoyo: true,
                    ease: 'Quad.easeOut'
                });
            }
        });

        this.score += 1;
        this.scoreText.setText('Bunnies: ' + this.score + ' / ' + this.totalBunnies);

        // All bunnies fed!
        if (this.score >= this.totalBunnies) {
            this.time.delayedCall(800, () => {
                this.spawnExitPortal();
            });
        }
    }

    spawnExitPortal ()
    {
        // Exit portal at the top-center
        this.exitPortal = this.add.image(512, 60, 'portal');
        this.exitPortal.setScale(0, PIXEL_SCALE);
        this.exitPortal.setAlpha(0);
        this.exitPortal.setDepth(10);
        this.exitPortal.setAngle(90);

        this.tweens.add({
            targets: this.exitPortal,
            angle: 450,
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
                this.exitPortalZone = this.add.zone(512, 60, 80, 40);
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

        // Player walks into the portal first
        this.tweens.add({
            targets: this.player,
            y: 60,
            alpha: 0,
            duration: 500,
            ease: 'Sine.easeIn',
            onComplete: () => {
                // Now march all bunnies into the portal one by one
                this.marchBunniesToPortal(() => {
                    // After all bunnies are in, close the portal
                    this.tweens.add({
                        targets: this.exitPortal,
                        scaleX: 0,
                        scaleY: 0,
                        alpha: 0,
                        duration: 400,
                        ease: 'Back.easeIn',
                        onComplete: () => {
                            this.scene.start('Level4');
                        }
                    });
                });
            }
        });
    }

    marchBunniesToPortal (onComplete)
    {
        const portalX = 512;
        const portalY = 60;

        // Get all bunny children and sort by distance so closer ones go first
        const bunnyList = this.bunnies.getChildren().filter(b => b.active);
        bunnyList.sort((a, b) => {
            const distA = Math.abs(a.x - portalX) + Math.abs(a.y - portalY);
            const distB = Math.abs(b.x - portalX) + Math.abs(b.y - portalY);
            return distA - distB;
        });

        let delay = 0;
        const stagger = 120; // ms between each bunny starting

        bunnyList.forEach((bunny, i) => {
            const bx = bunny.x;
            const by = bunny.y;
            const horizDist = Math.abs(bx - portalX);
            const vertDist = Math.abs(by - portalY);
            const horizDuration = Math.max(200, horizDist * 2.5);
            const vertDuration = Math.max(200, vertDist * 2.5);

            this.time.delayedCall(delay, () => {
                // Step 1: move horizontally to portal X
                this.tweens.add({
                    targets: bunny,
                    x: portalX,
                    duration: horizDuration,
                    ease: 'Sine.easeInOut',
                    onComplete: () => {
                        // Step 2: move vertically up to portal and fade out
                        this.tweens.add({
                            targets: bunny,
                            y: portalY,
                            alpha: 0,
                            scale: 0.5,
                            duration: vertDuration,
                            ease: 'Sine.easeIn',
                            onComplete: () => {
                                bunny.destroy();
                            }
                        });
                    }
                });
            });

            delay += stagger;
        });

        // Call onComplete after all bunnies have finished
        const totalTime = delay + 1200; // extra buffer for the last bunny's tweens
        this.time.delayedCall(totalTime, onComplete);
    }

    drawGround ()
    {
        const g = this.add.graphics();

        // Base grass
        g.fillStyle(0x5a9c4f);
        g.fillRect(0, 0, 1024, 768);

        // Subtle grid
        g.lineStyle(1, 0x4a8c3f, 0.3);
        for (let x = 0; x <= 1024; x += 64) { g.lineBetween(x, 0, x, 768); }
        for (let y = 0; y <= 768; y += 64) { g.lineBetween(0, y, 1024, y); }

        // Darker grass patches
        g.fillStyle(0x4a8c3f, 0.4);
        const patches = [
            [100, 200], [300, 500], [700, 150], [850, 600],
            [500, 400], [150, 650], [600, 300], [900, 350],
            [400, 100], [250, 350], [750, 500], [50, 450],
        ];
        patches.forEach(([px, py]) => {
            g.fillCircle(px, py, 20 + Math.random() * 15);
        });

        // Scatter some tiny flowers in the grass for ambiance
        const colors = [0xff6b8a, 0xffdd44, 0xffffff, 0xff8fab];
        for (let i = 0; i < 30; i++) {
            g.fillStyle(colors[i % colors.length], 0.5);
            g.fillCircle(
                Phaser.Math.Between(20, 1004),
                Phaser.Math.Between(20, 748),
                2 + Math.random() * 2
            );
        }
    }

    update ()
    {
        if (!this.player || !this.cursors) return;
        if (this.introPlaying) return;

        const speed = 250;
        let vx = 0;
        let vy = 0;

        if (this.cursors.left.isDown) { vx = -speed; }
        else if (this.cursors.right.isDown) { vx = speed; }

        if (this.cursors.up.isDown) { vy = -speed; }
        else if (this.cursors.down.isDown) { vy = speed; }

        // Normalize diagonal
        if (vx !== 0 && vy !== 0) {
            vx *= 0.707;
            vy *= 0.707;
        }

        this.player.setVelocity(vx, vy);

        if (vx < 0 && this.facingRight) {
            this.player.setFlipX(false); // art faces left natively
            this.facingRight = false;
        } else if (vx > 0 && !this.facingRight) {
            this.player.setFlipX(true); // flip to face right
            this.facingRight = true;
        }
    }

    shutdown ()
    {
        this.physics.world.gravity.y = 800;
    }
}
