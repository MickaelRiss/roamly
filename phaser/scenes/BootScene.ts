// BootScene — loads sprite assets if available, otherwise generates placeholder textures.
// Passes assetsLoaded flag to MapScene so it can branch rendering accordingly.

export class BootScene extends Phaser.Scene {
  private assetsLoaded = true;

  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    this.load.on('loaderror', () => {
      this.assetsLoaded = false;
    });
    this.load.spritesheet('tileset', '/assets/tileset.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('characters', '/assets/characters.png', { frameWidth: 16, frameHeight: 16 });
  }

  create() {
    if (this.assetsLoaded) {
      this.createAnimations();
    } else {
      this.createFallbackTextures();
    }
    this.scene.start('MapScene', { assetsLoaded: this.assetsLoaded });
  }

  // ─── Sprite animations (Kenney Roguelike/RPG Pack, 24-column sheet) ──────────

  private createAnimations() {
    // Player walk cycles — row 0, frames 0-11
    this.anims.create({
      key: 'walk-down',
      frames: this.anims.generateFrameNumbers('characters', { frames: [0, 1, 2] }),
      frameRate: 8,
      repeat: -1,
    });
    this.anims.create({
      key: 'walk-up',
      frames: this.anims.generateFrameNumbers('characters', { frames: [3, 4, 5] }),
      frameRate: 8,
      repeat: -1,
    });
    this.anims.create({
      key: 'walk-left',
      frames: this.anims.generateFrameNumbers('characters', { frames: [6, 7, 8] }),
      frameRate: 8,
      repeat: -1,
    });
    this.anims.create({
      key: 'walk-right',
      frames: this.anims.generateFrameNumbers('characters', { frames: [9, 10, 11] }),
      frameRate: 8,
      repeat: -1,
    });
    this.anims.create({
      key: 'idle-down',
      frames: [{ key: 'characters', frame: 1 }],
      frameRate: 1,
      repeat: 0,
    });

    // NPC idle animations — one frame each (row * 24 + 1)
    const npcRows: Array<{ id: string; row: number }> = [
      { id: 'sam', row: 1 },
      { id: 'emma', row: 2 },
      { id: 'jack', row: 3 },
      { id: 'mia', row: 4 },
    ];
    for (const { id, row } of npcRows) {
      this.anims.create({
        key: `idle-${id}`,
        frames: [{ key: 'characters', frame: row * 24 + 1 }],
        frameRate: 1,
        repeat: 0,
      });
    }
  }

  // ─── Fallback: procedural colored rectangles ──────────────────────────────────

  private createFallbackTextures() {
    this.createPlayerTextures();
    this.createNpcTexture();
    this.createTileTexture();
  }

  private makeRect(key: string, color: number, width = 16, height = 16) {
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(color, 1);
    g.fillRect(0, 0, width, height);
    g.lineStyle(2, 0x000000, 0.5);
    g.strokeRect(0, 0, width, height);
    g.generateTexture(key, width, height);
    g.destroy();
  }

  private createPlayerTextures() {
    this.makeRect('player-down', 0x4a9eff);
    this.makeRect('player-up', 0x2a7eff);
    this.makeRect('player-left', 0x3a8eff);
    this.makeRect('player-right', 0x5aaeff);
  }

  private createNpcTexture() {
    this.makeRect('npc', 0xff6b6b);
  }

  private createTileTexture() {
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x2d5a27, 1);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x1a3a18, 0.4);
    g.strokeRect(0, 0, 32, 32);
    g.generateTexture('tile', 32, 32);
    g.destroy();
  }
}
