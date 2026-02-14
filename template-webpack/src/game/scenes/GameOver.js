import { Scene } from 'phaser';

export class GameOver extends Scene
{
    constructor ()
    {
        super('GameOver');
    }

    create ()
    {
        this.cameras.main.setBackgroundColor(0xffc8d6);

        // Floating hearts in the background
        this.time.addEvent({
            delay: 400,
            repeat: 30,
            callback: () => {
                const hearts = ['💖', '💕', '💗', '🌸', '✨'];
                const x = Phaser.Math.Between(50, 974);
                const heart = this.add.text(x, 780, hearts[Phaser.Math.Between(0, hearts.length - 1)], {
                    fontSize: Phaser.Math.Between(18, 36)
                }).setAlpha(0.7);

                this.tweens.add({
                    targets: heart,
                    y: -50,
                    x: x + Phaser.Math.Between(-60, 60),
                    alpha: 0,
                    duration: 4000 + Math.random() * 2000,
                    ease: 'Sine.easeOut',
                    onComplete: () => { heart.destroy(); }
                });
            }
        });

        const title = this.add.text(512, 240, '💖 Happy Valentine\'s Day! 💖', {
            fontFamily: 'Arial Black', fontSize: 52, color: '#ff4466',
            stroke: '#ffffff', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: title,
            alpha: 1,
            y: 220,
            duration: 800,
            delay: 500,
            ease: 'Back.easeOut'
        });

        // Gentle pulse on the title
        this.tweens.add({
            targets: title,
            scale: 1.05,
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: 1500
        });

        const subtitle = this.add.text(512, 340, 'Thank you for playing 🐰🌸', {
            fontFamily: 'Arial Black', fontSize: 28, color: '#ffffff',
            stroke: '#ff6b8a', strokeThickness: 5,
            align: 'center'
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: subtitle,
            alpha: 1,
            duration: 600,
            delay: 1800,
            ease: 'Sine.easeOut'
        });

        const replay = this.add.text(512, 460, '♥ Click to play again ♥', {
            fontFamily: 'Arial Black', fontSize: 24, color: '#ffffff',
            stroke: '#000000', strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: replay,
            alpha: 1,
            duration: 600,
            delay: 3000,
            ease: 'Sine.easeOut'
        });

        this.tweens.add({
            targets: replay,
            alpha: 0.5,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: 3600
        });

        this.input.once('pointerdown', () => {
            this.cameras.main.fadeOut(800, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('MainMenu');
            });
        });
    }
}
