import { Scene } from 'phaser';
import { PIXEL_SCALE, CHAR_SCALE } from '../constants';

export class MainMenu extends Scene
{
    constructor ()
    {
        super('MainMenu');
    }

    create ()
    {
        this.cameras.main.setBackgroundColor(0x87CEEB);

        // Clouds
        this.add.image(150, 100, 'cloud').setAlpha(0.7).setScale(PIXEL_SCALE);
        this.add.image(700, 80, 'cloud').setAlpha(0.5).setScale(PIXEL_SCALE);

        // Title
        this.add.text(512, 250, '🌸 Mission: Valentine\'s Day 🌸', {
            fontFamily: 'Arial Black',
            fontSize: 52,
            color: '#ff4466',
            stroke: '#ffffff',
            strokeThickness: 8,
            align: 'center'
        }).setOrigin(0.5);

        // Player preview (double the game scale so it's a nice big preview)
        this.add.image(512, 380, 'player').setScale(CHAR_SCALE * 2).setFlipX(true);

        // Start prompt
        const startText = this.add.text(512, 500, 'Click to Start!', {
            fontFamily: 'Arial Black',
            fontSize: 32,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 6,
            align: 'center'
        }).setOrigin(0.5);

        // Pulsing start text
        this.tweens.add({
            targets: startText,
            scale: 1.1,
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        this.input.once('pointerdown', () => {
            this.scene.start('Game');
        });
    }
}
