import { Scene } from 'phaser';
import { PIXEL_SCALE, CHAR_SCALE } from '../constants';

export class Level4 extends Scene
{
    constructor ()
    {
        super('Level4');
        this.player = null;
        this.cursors = null;
        this.facingRight = true;
        this.introPlaying = true;
        this.transitioning = false;
        this.bunnies = [];
        this.bunniesArrived = 0;
        this.valentine = null;
        this.cottage = null;
        this.asked = false;
        this.trail = []; // position history for following
        this.spaceKey = null;
        this.waitingForSpace = false;
        this.playerMoving = false;
        this.stoppedFrames = 0;
    }

    create ()
    {
        // Top-down view — no gravity
        this.physics.world.gravity.y = 0;

        // Warm sunset / pink background
        this.cameras.main.setBackgroundColor(0xffd1dc);

        // Draw the scene ground
        this.drawGround();

        // Draw the cute cottage in center-right
        this.cottage = this.add.image(700, 340, 'cottage');
        this.cottage.setScale(PIXEL_SCALE);
        this.cottage.setDepth(2);

        // Valentine character standing by the cottage door
        this.valentine = this.add.sprite(700, 440, 'valentine');
        this.valentine.setScale(CHAR_SCALE);
        this.valentine.setDepth(4);

        // Idle bob animation on the valentine (pixel-safe, position only)
        this.tweens.add({
            targets: this.valentine,
            y: 437,
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Create the player off-screen to the left
        this.player = this.physics.add.sprite(-40, 384, 'player');
        this.player.setScale(CHAR_SCALE);
        this.player.setFlipX(true); // art faces left; flip to face right
        this.player.setCollideWorldBounds(false);
        this.player.setDragX(800);
        this.player.setDragY(800);
        this.player.setDepth(5);

        // Valentine overlap zone (invisible box near the valentine)
        this.valentineZone = this.add.zone(700, 440, 80, 80);
        this.physics.add.existing(this.valentineZone, true);
        this.physics.add.overlap(this.player, this.valentineZone, this.triggerValentine, null, this);

        // Keyboard input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        // Reset state
        this.introPlaying = true;
        this.transitioning = false;
        this.asked = false;
        this.waitingForSpace = false;
        this.bunnies = [];
        this.bunniesArrived = 0;
        this.trail = [];
        this.playerMoving = false;
        this.stoppedFrames = 0;

        // --- Portal intro from the LEFT ---
        this.playIntro();
    }

    playIntro ()
    {
        const portalX = 80;
        const portalY = 384;

        const portal = this.add.image(portalX, portalY, 'portal');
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
                // 2. Player walks out of the portal
                this.player.setPosition(portalX, portalY);
                this.player.setAlpha(0);
                this.player.setVelocity(0, 0);

                this.tweens.add({
                    targets: this.player,
                    alpha: 1,
                    duration: 300
                });

                this.tweens.add({
                    targets: this.player,
                    x: 220,
                    duration: 800,
                    ease: 'Sine.easeOut',
                    onComplete: () => {
                        // 3. Bunnies file out of the portal
                        this.marchBunniesOut(portal, portalGlow);
                    }
                });
            }
        });
    }

    marchBunniesOut (portal, portalGlow)
    {
        const totalBunnies = 18;
        const portalX = 80;
        const portalY = 384;
        const playerX = 220;

        // Bunnies will line up behind the player in a single-file column
        let delay = 0;
        const stagger = 180;

        for (let i = 0; i < totalBunnies; i++) {
            // Each bunny lines up behind the player, spaced out to the left
            const targetX = playerX - 30 - i * 22;
            const targetY = portalY;

            // Pre-compute personality for this bunny
            const restAngle = (i / totalBunnies) * Math.PI * 2 + (Math.random() * 0.4 - 0.2);
            const restDist = 50 + Math.random() * 40;
            const offsetX = (Math.random() - 0.5) * 30;
            const offsetY = (Math.random() - 0.5) * 30;
            const followSpeed = 0.06 + Math.random() * 0.06;

            this.time.delayedCall(delay, () => {
                // Bunny emerges from portal
                const bunny = this.add.image(portalX, portalY, 'bunny_happy');
                bunny.setScale(0);
                bunny.setAlpha(0);
                bunny.setFlipX(true);
                bunny.setDepth(3);

                // Store personality data on the bunny
                bunny.setData('offsetX', offsetX);
                bunny.setData('offsetY', offsetY);
                bunny.setData('followSpeed', followSpeed);
                bunny.setData('restAngle', restAngle);
                bunny.setData('restDist', restDist);

                this.bunnies.push(bunny);

                // Fade in & grow
                this.tweens.add({
                    targets: bunny,
                    alpha: 1,
                    scale: PIXEL_SCALE,
                    duration: 250
                });

                // Walk to their spot in the line
                this.tweens.add({
                    targets: bunny,
                    x: targetX,
                    y: targetY,
                    duration: 400 + i * 15,
                    ease: 'Sine.easeOut',
                    onComplete: () => {
                        this.bunniesArrived++;

                        // All bunnies arrived → close portal & start
                        if (this.bunniesArrived >= totalBunnies) {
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

                                    // Seed the trail with positions behind the player
                                    // so bunnies have something to follow immediately
                                    this.trail = [];
                                    for (let t = 0; t < totalBunnies * 12 + 20; t++) {
                                        this.trail.push({ x: this.player.x, y: this.player.y });
                                    }

                                    this.introPlaying = false;
                                    this.player.setCollideWorldBounds(true);
                                }
                            });
                        }
                    }
                });
            });

            delay += stagger;
        }
    }

    triggerValentine ()
    {
        if (this.asked || this.introPlaying) return;
        this.asked = true;
        this.introPlaying = true; // Disable player input
        this.player.setVelocity(0, 0);

        // --- Cutscene ---

        // 1. Player walks up to the valentine
        this.tweens.add({
            targets: this.player,
            x: 640,
            y: 440,
            duration: 600,
            ease: 'Sine.easeOut',
            onComplete: () => {
                // 2. March bunnies to gather around the couple
                this.gatherBunniesAroundCouple(() => {
                    // 3. Ask the question!
                    this.showValentineQuestion();
                });
            }
        });
    }

    getHeartPositions (centerX, centerY, count, scale)
    {
        // Parametric heart curve:
        // x = 16 sin³(t)
        // y = -(13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t))
        const positions = [];
        for (let i = 0; i < count; i++) {
            const t = (i / count) * Math.PI * 2;
            const sinT = Math.sin(t);
            const hx = 16 * sinT * sinT * sinT;
            const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            positions.push({
                x: centerX + hx * scale,
                y: centerY + hy * scale
            });
        }
        return positions;
    }

    gatherBunniesAroundCouple (onComplete)
    {
        const centerX = 670;
        const centerY = 430;

        // Generate heart-shaped positions around the couple
        const heartPos = this.getHeartPositions(centerX, centerY, this.bunnies.length, 7);

        let completed = 0;
        const total = this.bunnies.length;

        this.bunnies.forEach((bunny, i) => {
            const targetX = heartPos[i].x + (Math.random() * 6 - 3);
            const targetY = heartPos[i].y + (Math.random() * 6 - 3);
            const delay = i * 80;

            this.time.delayedCall(delay, () => {
                this.tweens.add({
                    targets: bunny,
                    x: targetX,
                    y: targetY,
                    duration: 800 + Math.random() * 300,
                    ease: 'Sine.easeInOut',
                    onComplete: () => {
                        // Idle bob in place
                        this.tweens.add({
                            targets: bunny,
                            y: targetY - 3,
                            duration: 700 + Math.random() * 300,
                            yoyo: true,
                            repeat: -1,
                            ease: 'Sine.easeInOut'
                        });

                        completed++;
                        if (completed >= total) {
                            onComplete();
                        }
                    }
                });
            });
        });

        // Safety fallback
        if (total === 0) { onComplete(); }
    }

    showValentineQuestion ()
    {
        // Dim the background slightly
        const overlay = this.add.rectangle(512, 384, 1024, 768, 0x000000, 0);
        overlay.setDepth(8);
        this.tweens.add({
            targets: overlay,
            fillAlpha: 0.25,
            duration: 600
        });

        // Big heart burst around the couple
        this.time.delayedCall(400, () => {
            this.spawnHeartBurst(670, 400, 20);
        });

        // Speech bubble / question text
        const bubbleBg = this.add.graphics();
        bubbleBg.setDepth(11);
        bubbleBg.setAlpha(0);

        // Draw a rounded rectangle speech bubble
        bubbleBg.fillStyle(0xffffff, 0.95);
        bubbleBg.fillRoundedRect(420, 200, 500, 120, 20);
        // Little triangle pointer
        bubbleBg.fillTriangle(640, 320, 670, 340, 700, 320);

        this.tweens.add({
            targets: bubbleBg,
            alpha: 1,
            duration: 400,
            delay: 600,
            ease: 'Sine.easeOut'
        });

        const questionText = this.add.text(670, 250, 'Will you be my Valentine? 💖', {
            fontFamily: 'Arial Black',
            fontSize: 30,
            color: '#ff4466',
            align: 'center',
            wordWrap: { width: 460 }
        }).setOrigin(0.5).setDepth(12).setAlpha(0);

        this.tweens.add({
            targets: questionText,
            alpha: 1,
            duration: 400,
            delay: 800,
            ease: 'Sine.easeOut'
        });

        // Show "Press SPACE" prompt — wait for the user to press space
        const spacePrompt = this.add.text(670, 295, '[ Press SPACE ]', {
            fontFamily: 'Arial',
            fontSize: 18,
            color: '#cc88ff',
            align: 'center'
        }).setOrigin(0.5).setDepth(12).setAlpha(0);

        this.tweens.add({
            targets: spacePrompt,
            alpha: 1,
            duration: 400,
            delay: 1400,
            ease: 'Sine.easeOut'
        });

        // Gentle pulse on the prompt
        this.tweens.add({
            targets: spacePrompt,
            alpha: 0.4,
            duration: 700,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: 2000
        });

        // Enable waiting for space after the question is visible
        this.time.delayedCall(1500, () => {
            this.waitingForSpace = true;
        });
    }

    triggerYesResponse ()
    {
        // Valentine's excited bounce
        this.tweens.add({
            targets: this.valentine,
            y: this.valentine.y - 20,
            duration: 200,
            yoyo: true,
            repeat: 2,
            ease: 'Quad.easeOut'
        });

        // Response text
        const responseText = this.add.text(670, 170, '💕 Yes!! 💕', {
            fontFamily: 'Arial Black',
            fontSize: 42,
            color: '#ff6b8a',
            stroke: '#ffffff',
            strokeThickness: 6,
            align: 'center'
        }).setOrigin(0.5).setDepth(12).setAlpha(0);

        this.tweens.add({
            targets: responseText,
            alpha: 1,
            y: 150,
            duration: 600,
            ease: 'Back.easeOut'
        });

        // Massive heart explosion
        this.spawnHeartBurst(670, 380, 40);

        // Bunnies bounce with joy
        this.bunnies.forEach((bunny, i) => {
            this.time.delayedCall(i * 50, () => {
                this.tweens.add({
                    targets: bunny,
                    y: bunny.y - 15,
                    duration: 200,
                    yoyo: true,
                    repeat: 3,
                    ease: 'Quad.easeOut'
                });
            });
        });

        // Continuous gentle hearts floating up
        this.time.addEvent({
            delay: 300,
            repeat: 15,
            callback: () => {
                this.spawnFloatingHeart(
                    Phaser.Math.Between(300, 900),
                    Phaser.Math.Between(500, 700)
                );
            }
        });

        // Fade to end screen after the celebration
        this.time.delayedCall(5000, () => {
            this.cameras.main.fadeOut(1500, 255, 200, 220);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('GameOver');
            });
        });
    }

    spawnHeartBurst (x, y, count)
    {
        for (let i = 0; i < count; i++) {
            const heart = this.add.text(x, y, '💖', {
                fontSize: Phaser.Math.Between(16, 32)
            }).setDepth(9).setAlpha(0.9);

            const angle = Math.random() * Math.PI * 2;
            const dist = 80 + Math.random() * 150;
            const targetX = x + Math.cos(angle) * dist;
            const targetY = y + Math.sin(angle) * dist;

            this.tweens.add({
                targets: heart,
                x: targetX,
                y: targetY,
                alpha: 0,
                scale: { from: 0.3, to: 1.5 },
                duration: 1000 + Math.random() * 800,
                ease: 'Quad.easeOut',
                onComplete: () => { heart.destroy(); }
            });
        }
    }

    spawnFloatingHeart (x, y)
    {
        const hearts = ['💖', '💕', '💗', '🌸', '✨'];
        const heart = this.add.text(x, y, hearts[Phaser.Math.Between(0, hearts.length - 1)], {
            fontSize: Phaser.Math.Between(20, 36)
        }).setDepth(9).setAlpha(0.8);

        this.tweens.add({
            targets: heart,
            y: y - 200,
            x: x + Phaser.Math.Between(-40, 40),
            alpha: 0,
            duration: 2000 + Math.random() * 1000,
            ease: 'Sine.easeOut',
            onComplete: () => { heart.destroy(); }
        });
    }

    drawGround ()
    {
        const g = this.add.graphics();

        // Warm pink-tinted grass
        g.fillStyle(0x7ab87a);
        g.fillRect(0, 0, 1024, 768);

        // Lighter patches
        g.fillStyle(0x8ac88a, 0.5);
        const patches = [
            [150, 200], [400, 500], [800, 150], [250, 650],
            [600, 300], [900, 500], [100, 450], [700, 600],
        ];
        patches.forEach(([px, py]) => {
            g.fillCircle(px, py, 25 + Math.random() * 15);
        });

        // Little flower path leading to the cottage
        g.fillStyle(0xdeb887, 0.3);
        // Curving dirt path from left to cottage
        for (let x = 0; x <= 700; x += 10) {
            const pathY = 400 + Math.sin(x / 80) * 30;
            g.fillCircle(x, pathY, 20);
        }

        // Scattered wildflowers around the edges
        const flowerColors = [0xff6b8a, 0xffdd44, 0xff8fab, 0xffffff, 0xffaacc];
        for (let i = 0; i < 60; i++) {
            g.fillStyle(flowerColors[i % flowerColors.length], 0.6);
            g.fillCircle(
                Phaser.Math.Between(0, 1024),
                Phaser.Math.Between(0, 768),
                1.5 + Math.random() * 2
            );
        }

        // Some bushes / hedges around the cottage
        g.fillStyle(0x3a7a3a, 0.6);
        g.fillCircle(600, 280, 18);
        g.fillCircle(800, 280, 18);
        g.fillCircle(580, 480, 15);
        g.fillCircle(820, 480, 15);

        g.fillStyle(0x4a8a4a, 0.5);
        g.fillCircle(610, 275, 12);
        g.fillCircle(810, 275, 12);
    }

    update ()
    {
        if (!this.player || !this.cursors) return;

        // Check for space press during the valentine question
        if (this.waitingForSpace && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            this.waitingForSpace = false;
            this.triggerYesResponse();
        }

        if (this.introPlaying) return;

        const speed = 220;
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

        // Detect if player is moving
        const isMoving = (vx !== 0 || vy !== 0);
        if (isMoving) {
            this.playerMoving = true;
            this.stoppedFrames = 0;
        } else {
            this.stoppedFrames++;
            if (this.stoppedFrames > 15) {
                this.playerMoving = false;
            }
        }

        // Record player trail for following
        if (isMoving) {
            this.trail.unshift({ x: this.player.x, y: this.player.y });
            const maxTrail = this.bunnies.length * 14 + 30;
            if (this.trail.length > maxTrail) {
                this.trail.length = maxTrail;
            }
        }

        // Bunnies follow the player
        if (!this.asked) {
            this.bunniesFollow();
        }
    }

    bunniesFollow ()
    {
        const px = this.player.x;
        const py = this.player.y;
        const spacing = 14; // trail frames between each bunny

        // Blend factor: 0 = fully following trail, 1 = fully at rest position
        // Ramps up slowly over ~60 frames after stopping
        const restBlend = this.playerMoving ? 0 : Math.min(this.stoppedFrames / 60, 1);

        this.bunnies.forEach((bunny, i) => {
            if (!bunny.active) return;

            const offX = bunny.getData('offsetX');
            const offY = bunny.getData('offsetY');
            const spd = bunny.getData('followSpeed');

            // Trail target (where bunny would be if following)
            let trailX = px + offX;
            let trailY = py + offY;
            if (this.trail.length > 1) {
                const trailIndex = Math.min((i + 1) * spacing, this.trail.length - 1);
                const trailPt = this.trail[trailIndex];
                if (trailPt) {
                    trailX = trailPt.x + offX;
                    trailY = trailPt.y + offY;
                }
            }

            // Rest target (where bunny would settle when stopped)
            const angle = bunny.getData('restAngle');
            const dist = bunny.getData('restDist');
            const restX = px + Math.cos(angle) * dist;
            const restY = py + Math.sin(angle) * dist;

            // Blend between trail and rest targets
            const targetX = trailX + (restX - trailX) * restBlend;
            const targetY = trailY + (restY - trailY) * restBlend;

            // Smooth lerp — each bunny has its own speed
            bunny.x += (targetX - bunny.x) * spd;
            bunny.y += (targetY - bunny.y) * spd;
        });
    }

    shutdown ()
    {
        this.physics.world.gravity.y = 800;
    }
}
