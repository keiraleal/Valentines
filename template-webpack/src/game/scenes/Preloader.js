import { Scene } from 'phaser';

export class Preloader extends Scene
{
    constructor ()
    {
        super('Preloader');
    }

    init ()
    {
        this.add.image(512, 384, 'background');

        this.add.rectangle(512, 384, 468, 32).setStrokeStyle(1, 0xffffff);

        const bar = this.add.rectangle(512-230, 384, 4, 28, 0xffffff);

        this.load.on('progress', (progress) => {
            bar.width = 4 + (460 * progress);
        });
    }

    preload ()
    {
        this.load.setPath('assets');

        // =============================================
        // HOW TO SWAP IN YOUR OWN PIXEL ART
        // =============================================
        // 1. Draw your sprites at their NATIVE pixel-art
        //    size (see sizes below). Do NOT pre-scale them.
        //    Every sprite is displayed at PIXEL_SCALE (4×)
        //    so 1 art pixel = 4 screen pixels.
        //
        // 2. Export each sprite as a .png and drop it in
        //    public/assets/.
        //
        // 3. Uncomment the matching load line below.
        //
        // 4. Once ALL sprites are loaded from files,
        //    delete generatePlaceholderTextures() in create().
        //
        // Sprite sizes (native, before PIXEL_SCALE):
        //   player       16×24   the main character
        //   ground       16×16   tileable ground block
        //   platform     32×6    floating platform
        //   flower        8×8    collectible flower
        //   cloud        50×30   decorative background cloud
        //   portal       20×40   entry / exit portal
        //   bunny        14×14   top-down bunny
        //   bunny_happy  14×14   bunny with flower on head
        //   valentine    16×24   valentine character
        //   cottage      40×35   cute cottage building
        // =============================================
        this.load.image('player',      'player.png');
        this.load.image('ground',      'ground.png');
        this.load.image('platform',    'platform.png');
        this.load.image('flower',      'flower.png');
        this.load.image('cloud',       'cloud.png');
        this.load.image('portal',      'portal.png');
        this.load.image('bunny',       'bunny.png');
        this.load.image('bunny_happy', 'bunny_happy.png');
        this.load.image('valentine',   'valentine.png');
        this.load.image('cottage',     'cottage.png');
    }

    create ()
    {
        // =============================================
        // PLACEHOLDER GRAPHICS — delete this whole block
        // once you load your own pixel art above.
        // =============================================
        this.generatePlaceholderTextures();

        this.scene.start('MainMenu');
    }

    generatePlaceholderTextures ()
    {
        // Player character (16×24 — displays as 64×96 at 4×)
        const charG = this.make.graphics({ add: false });
        charG.fillStyle(0xff6b6b); charG.fillRect(4, 8, 8, 10);          // body
        charG.fillStyle(0xffdbac); charG.fillCircle(8, 5, 4);             // head
        charG.fillStyle(0x333333); charG.fillRect(6, 4, 1, 1); charG.fillRect(9, 4, 1, 1); // eyes
        charG.lineStyle(1, 0x333333); charG.beginPath();
        charG.arc(8, 6, 2, 0.3, Math.PI - 0.3, false); charG.strokePath(); // smile
        charG.fillStyle(0x4a69bd); charG.fillRect(5, 18, 2, 4); charG.fillRect(9, 18, 2, 4); // legs
        charG.fillStyle(0x333333); charG.fillRect(4, 22, 3, 2); charG.fillRect(9, 22, 3, 2); // shoes
        charG.generateTexture('player', 16, 24); charG.destroy();

        // Ground tile (16×16 — displays as 64×64 at 4×)
        const groundG = this.make.graphics({ add: false });
        groundG.fillStyle(0x4a8c3f); groundG.fillRect(0, 0, 16, 16);
        groundG.fillStyle(0x5a9c4f); groundG.fillRect(0, 0, 16, 2);
        groundG.fillStyle(0x6aac5f);
        for (let i = 0; i < 16; i += 2) { groundG.fillTriangle(i, 2, i + 1, 0, i + 2, 2); }
        groundG.generateTexture('ground', 16, 16); groundG.destroy();

        // Platform (32×6 — displays as 128×24 at 4×)
        const platG = this.make.graphics({ add: false });
        platG.fillStyle(0x8B6914); platG.fillRoundedRect(0, 0, 32, 6, 2);
        platG.fillStyle(0x9B7924); platG.fillRect(1, 1, 30, 2);
        platG.generateTexture('platform', 32, 6); platG.destroy();

        // Flower collectible (8×8 — displays as 32×32 at 4×)
        const flowerG = this.make.graphics({ add: false });
        const fcx = 4, fcy = 3;
        const fPetals = [0xff6b8a, 0xff8fab, 0xff6b8a, 0xff8fab, 0xff6b8a];
        for (let i = 0; i < 5; i++) {
            const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
            flowerG.fillStyle(fPetals[i]);
            flowerG.fillCircle(fcx + Math.cos(angle) * 2, fcy + Math.sin(angle) * 2, 1.5);
        }
        flowerG.fillStyle(0xffdd44); flowerG.fillCircle(fcx, fcy, 1);
        flowerG.fillStyle(0x4a9c3f); flowerG.fillRect(3, 5, 1, 3);
        flowerG.generateTexture('flower', 8, 8); flowerG.destroy();

        // Bunny (top-down, 14×14 — displays as 56×56 at 4×)
        const bunnyG = this.make.graphics({ add: false });
        bunnyG.fillStyle(0xeeeeee); bunnyG.fillCircle(7, 8, 5);                     // body
        bunnyG.fillStyle(0xeeeeee); bunnyG.fillEllipse(4, 2, 3, 6); bunnyG.fillEllipse(10, 2, 3, 6); // ears
        bunnyG.fillStyle(0xffaaaa); bunnyG.fillEllipse(4, 2, 1.5, 4); bunnyG.fillEllipse(10, 2, 1.5, 4); // inner ear
        bunnyG.fillStyle(0x333333); bunnyG.fillCircle(5, 7, 1); bunnyG.fillCircle(9, 7, 1); // eyes
        bunnyG.fillStyle(0xff8888); bunnyG.fillCircle(7, 9, 1);                     // nose
        bunnyG.fillStyle(0xffffff); bunnyG.fillCircle(7, 13, 1.5);                  // tail
        bunnyG.generateTexture('bunny', 14, 14); bunnyG.destroy();

        // Happy bunny (14×14 — displays as 56×56 at 4×)
        const happyG = this.make.graphics({ add: false });
        happyG.fillStyle(0xeeeeee); happyG.fillCircle(7, 8, 5);                     // body
        happyG.fillStyle(0xeeeeee); happyG.fillEllipse(4, 2, 3, 6); happyG.fillEllipse(10, 2, 3, 6); // ears
        happyG.fillStyle(0xffaaaa); happyG.fillEllipse(4, 2, 1.5, 4); happyG.fillEllipse(10, 2, 1.5, 4); // inner ear
        happyG.lineStyle(1, 0x333333);
        happyG.beginPath(); happyG.arc(5, 7, 1, Math.PI, 0, false); happyG.strokePath(); // happy eyes
        happyG.beginPath(); happyG.arc(9, 7, 1, Math.PI, 0, false); happyG.strokePath();
        happyG.fillStyle(0xff8888); happyG.fillCircle(7, 9, 1);                     // nose
        happyG.fillStyle(0xffffff); happyG.fillCircle(7, 13, 1.5);                  // tail
        happyG.fillStyle(0xff6b8a); happyG.fillCircle(11, 4, 1.5); happyG.fillCircle(13, 4, 1.5); // flower on head
        happyG.fillStyle(0xffdd44); happyG.fillCircle(12, 4, 1);
        happyG.generateTexture('bunny_happy', 14, 14); happyG.destroy();

        // Portal (20×40 — displays as 80×160 at 4×)
        const portalG = this.make.graphics({ add: false });
        portalG.fillStyle(0x8844ff, 0.3); portalG.fillEllipse(10, 20, 20, 40);
        portalG.fillStyle(0xaa66ff, 0.5); portalG.fillEllipse(10, 20, 16, 34);
        portalG.fillStyle(0xcc88ff, 0.7); portalG.fillEllipse(10, 20, 11, 27);
        portalG.fillStyle(0xeeccff, 0.9); portalG.fillEllipse(10, 20, 6, 19);
        portalG.fillStyle(0xffffff, 0.8); portalG.fillEllipse(10, 20, 3, 12);
        portalG.generateTexture('portal', 20, 40); portalG.destroy();

        // Cloud (50×30 — displays as 200×120 at 4×)
        const cloudG = this.make.graphics({ add: false });
        cloudG.fillStyle(0xffffff, 0.8);
        cloudG.fillCircle(15, 15, 10); cloudG.fillCircle(25, 12, 12);
        cloudG.fillCircle(35, 15, 10); cloudG.fillCircle(22, 18, 9); cloudG.fillCircle(28, 18, 9);
        cloudG.generateTexture('cloud', 50, 30); cloudG.destroy();

        // Valentine character (16×24 — displays as 64×96 at 4×)
        const valG = this.make.graphics({ add: false });
        valG.fillStyle(0xff6b8a); valG.fillRect(3, 8, 10, 10);           // dress
        valG.fillStyle(0xff8fab); valG.fillTriangle(2, 18, 8, 12, 14, 18); // dress flair
        valG.fillStyle(0xffdbac); valG.fillCircle(8, 5, 4);               // head
        valG.fillStyle(0x8B4513); valG.fillCircle(8, 3, 4); valG.fillCircle(5, 5, 2); valG.fillCircle(11, 5, 2); // hair
        valG.fillStyle(0xff4466); valG.fillTriangle(11, 1, 14, 0, 12, 3); // bow
        valG.fillStyle(0x333333); valG.fillRect(6, 4, 1, 1); valG.fillRect(9, 4, 1, 1); // eyes
        valG.lineStyle(1, 0xff4466); valG.beginPath();
        valG.arc(8, 6, 2, 0.3, Math.PI - 0.3, false); valG.strokePath(); // smile
        valG.fillStyle(0xffdbac); valG.fillRect(5, 18, 2, 4); valG.fillRect(9, 18, 2, 4); // legs
        valG.fillStyle(0xff4466); valG.fillRect(4, 22, 3, 2); valG.fillRect(9, 22, 3, 2); // shoes
        valG.generateTexture('valentine', 16, 24); valG.destroy();

        // Cute cottage (40×35 — displays as 160×140 at 4×)
        const cotG = this.make.graphics({ add: false });
        cotG.fillStyle(0xffe4c4); cotG.fillRect(5, 14, 30, 20);          // walls
        cotG.fillStyle(0xcc5555); cotG.fillTriangle(2, 15, 20, 2, 38, 15); // roof
        cotG.fillStyle(0xdd6666); cotG.fillTriangle(5, 15, 20, 5, 35, 15); // roof trim
        cotG.fillStyle(0x8B5A2B); cotG.fillRect(15, 22, 8, 12);          // door
        cotG.fillStyle(0xffdd44); cotG.fillCircle(21, 28, 1);             // knob
        cotG.fillStyle(0xaaddff); cotG.fillRect(7, 19, 6, 6); cotG.fillRect(27, 19, 6, 6); // windows
        cotG.lineStyle(1, 0xffffff);
        cotG.lineBetween(7, 22, 13, 22); cotG.lineBetween(10, 19, 10, 25); // window bars left
        cotG.lineBetween(27, 22, 33, 22); cotG.lineBetween(30, 19, 30, 25); // window bars right
        cotG.fillStyle(0xaa4444); cotG.fillRect(29, 5, 5, 9);             // chimney
        cotG.fillStyle(0xff4466); cotG.fillCircle(17, 20, 1.5); cotG.fillCircle(21, 20, 1.5); // heart on door
        cotG.fillTriangle(16, 21, 19, 24, 22, 21);
        cotG.generateTexture('cottage', 40, 35); cotG.destroy();
    }
}
