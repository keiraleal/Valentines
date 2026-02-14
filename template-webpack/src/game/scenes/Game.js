import { Scene } from 'phaser';
import { PIXEL_SCALE, CHAR_SCALE } from '../constants';

export class Game extends Scene
{
    constructor ()
    {
        super('Game');
        this.player = null;
        this.cursors = null;
        this.platforms = null;
        this.flowers = null;
        this.score = 0;
        this.scoreText = null;
        this.facingRight = true;
        this.introPlaying = true;
        this.exitPortal = null;
        this.exitPortalZone = null;
        this.transitioning = false;
    }

    create ()
    {
        // Reset state (constructor only runs once, create runs every restart)
        this.exitPortal = null;
        this.exitPortalZone = null;
        this.transitioning = false;
        this.facingRight = true;

        // Sky gradient background
        this.cameras.main.setBackgroundColor(0x87CEEB);

        // Add clouds in the background
        this.add.image(150, 100, 'cloud').setAlpha(0.7).setScale(PIXEL_SCALE);
        this.add.image(500, 60, 'cloud').setAlpha(0.5).setScale(PIXEL_SCALE);
        this.add.image(800, 120, 'cloud').setAlpha(0.6).setScale(PIXEL_SCALE);
        this.add.image(350, 160, 'cloud').setAlpha(0.4).setScale(PIXEL_SCALE);

        // Create ground - static physics group
        this.platforms = this.physics.add.staticGroup();

        // Build the ground across the bottom (tile at PIXEL_SCALE)
        const tileW = 16 * PIXEL_SCALE; // 16px texture → 64px on screen
        for (let x = 0; x < 1024; x += tileW) {
            this.platforms.create(x + tileW / 2, 740, 'ground').setScale(PIXEL_SCALE).refreshBody();
        }

        // Add floating platforms (uniform PIXEL_SCALE)
        [
            [200, 580], [550, 480], [850, 560],
            [100, 400], [700, 370], [400, 300]
        ].forEach(([px, py]) => {
            this.platforms.create(px, py, 'platform').setScale(PIXEL_SCALE).refreshBody();
        });

        // Create the player off-screen to the left
        this.player = this.physics.add.sprite(-30, 620, 'player');
        this.player.setScale(CHAR_SCALE);
        this.player.setFlipX(true); // art faces left; flip to face right
        this.player.setBounce(0.15);
        this.player.setCollideWorldBounds(false); // off during intro
        this.player.setDragX(600);

        // Create collectible flowers (static group — no physics gravity)
        this.flowers = this.physics.add.staticGroup();
        this.spawnFlowers();

        // Colliders
        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.overlap(this.player, this.flowers, this.collectFlower, null, this);

        // Keyboard input
        this.cursors = this.input.keyboard.createCursorKeys();

        // Score display
        this.score = 0;
        this.scoreText = this.add.text(20, 20, 'Flowers: 0', {
            fontFamily: 'Arial Black',
            fontSize: 28,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 6
        });

        // --- Portal intro animation ---
        this.introPlaying = true;

        // Portal appears on the left
        const portal = this.add.image(80, 660, 'portal');
        portal.setScale(0, PIXEL_SCALE);
        portal.setAlpha(0);
        portal.setDepth(10);

        // Spinning glow tween on the portal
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
                // 2. Player walks out of the portal
                this.player.setPosition(80, 620);
                this.player.setAlpha(0);
                this.player.setVelocity(0, 0);

                // Fade player in as they emerge
                this.tweens.add({
                    targets: this.player,
                    alpha: 1,
                    duration: 300
                });

                // Walk the player to the right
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

                                // Enable player control
                                this.introPlaying = false;
                                this.player.setCollideWorldBounds(true);
                            }
                        });
                    }
                });
            }
        });
    }

    spawnFlowers ()
    {
        // Place flowers above platforms
        const positions = [
            { x: 200, y: 550 },
            { x: 550, y: 450 },
            { x: 850, y: 530 },
            { x: 100, y: 370 },
            { x: 700, y: 340 },
            { x: 400, y: 270 },
            { x: 300, y: 680 },
            { x: 750, y: 680 },
            { x: 512, y: 680 },
        ];

        positions.forEach(pos => {
            const flower = this.flowers.create(pos.x, pos.y, 'flower');
            flower.setScale(PIXEL_SCALE);
            flower.setOrigin(0.5, 0.5);
            flower.refreshBody();

            // Gentle bobbing tween (visual only, doesn't affect physics body)
            this.tweens.add({
                targets: flower,
                y: pos.y - 8,
                duration: 1000 + Math.random() * 500,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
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

        // Remove the flower
        flower.destroy();

        // Update score
        this.score += 1;
        this.scoreText.setText('Flowers: ' + this.score);

        // Check win condition — open exit portal
        if (this.flowers.countActive(true) === 0 && !this.exitPortal) {
            this.spawnExitPortal();
        }
    }

    spawnExitPortal ()
    {
        // Exit portal on the right side
        this.exitPortal = this.add.image(944, 660, 'portal');
        this.exitPortal.setScale(0, PIXEL_SCALE);
        this.exitPortal.setAlpha(0);
        this.exitPortal.setDepth(10);

        // Spinning glow
        this.tweens.add({
            targets: this.exitPortal,
            angle: 360,
            duration: 2000,
            repeat: -1
        });

        // Open animation
        this.tweens.add({
            targets: this.exitPortal,
            scaleX: PIXEL_SCALE,
            scaleY: PIXEL_SCALE,
            alpha: 1,
            duration: 500,
            ease: 'Back.easeOut',
            onComplete: () => {
                // Create an overlap zone at the portal
                this.exitPortalZone = this.add.zone(944, 680, 40, 80);
                this.physics.add.existing(this.exitPortalZone, true);
                this.physics.add.overlap(this.player, this.exitPortalZone, this.enterExitPortal, null, this);
            }
        });

    }

    enterExitPortal ()
    {
        if (this.transitioning) return;
        this.transitioning = true;

        // Disable controls
        this.introPlaying = true;
        this.player.setVelocity(0, 0);
        this.player.body.setAllowGravity(false);

        // Player walks into the portal and fades
        this.tweens.add({
            targets: this.player,
            x: 944,
            alpha: 0,
            duration: 500,
            ease: 'Sine.easeIn',
            onComplete: () => {
                // Portal closes
                this.tweens.add({
                    targets: this.exitPortal,
                    scaleX: 0,
                    scaleY: 0,
                    alpha: 0,
                    duration: 400,
                    ease: 'Back.easeIn',
                    onComplete: () => {
                        // Transition to Level 2
                        this.scene.start('Level2');
                    }
                });
            }
        });
    }

    update ()
    {
        if (!this.player || !this.cursors) return;

        // Don't allow input during intro or transition
        if (this.introPlaying) return;

        const onGround = this.player.body.touching.down;
        const speed = 250;

        // Left / Right movement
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
        } else {
            // Decelerate naturally (dragX handles this)
        }

        // Jump (only when on the ground)
        if (this.cursors.up.isDown && onGround) {
            this.player.setVelocityY(-500);
        }

    }
}
