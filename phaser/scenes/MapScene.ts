import { emitter } from '@/lib/emitter';
import { NPC_DEFINITIONS } from '@/lib/scenarios';

const MAP_COLS = 20;
const MAP_ROWS = 15;
const TILE_SIZE = 32;
const PLAYER_SPEED = 160;
const NPC_PROXIMITY = 80;

// 20×15 tile map (0 = grass, 1 = dirt path, 2 = stone floor, 3 = cobblestone)
// Zones: café rows 2-4 cols 3-7, library rows 3-4 cols 13-17,
//        park rows 11-12 cols 6-11, bakery rows 11-12 cols 14-18
// Paths: row 7 horizontal, col 9 vertical
const TILE_MAP = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 2, 2, 2, 2, 2, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 2, 2, 2, 2, 2, 0, 1, 0, 0, 0, 2, 2, 2, 2, 2, 0, 0],
  [0, 0, 0, 2, 2, 2, 2, 2, 0, 1, 0, 0, 0, 2, 2, 2, 2, 2, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 3, 3, 3, 1, 3, 3, 0, 0, 2, 2, 2, 2, 2, 0],
  [0, 0, 0, 0, 0, 0, 3, 3, 3, 1, 3, 3, 0, 0, 2, 2, 2, 2, 2, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

interface NpcSprite extends Phaser.Physics.Arcade.Sprite {
  npcId: string;
  npcName: string;
}

export class MapScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private npcs: NpcSprite[] = [];
  private nearbyNpcId: string | null = null;
  private currentTexture = 'player-down';
  private currentAnim = '';
  private assetsLoaded = false;

  constructor() {
    super({ key: 'MapScene' });
  }

  create(data: { assetsLoaded?: boolean }) {
    this.assetsLoaded = data?.assetsLoaded ?? false;
    this.buildTileMap();
    this.createPlayer();
    this.createNpcs();
    this.setupCamera();
    this.setupInput();
  }

  private buildTileMap() {
    const worldWidth = MAP_COLS * TILE_SIZE;
    const worldHeight = MAP_ROWS * TILE_SIZE;

    if (this.assetsLoaded) {
      const map = this.make.tilemap({ data: TILE_MAP, tileWidth: 16, tileHeight: 16 });
      const tiles = map.addTilesetImage('village', 'tileset')!;
      const layer = map.createLayer(0, tiles, 0, 0)!;
      layer.setScale(2); // 16px → 32px display
    } else {
      for (let row = 0; row < MAP_ROWS; row++) {
        for (let col = 0; col < MAP_COLS; col++) {
          this.add.image(col * TILE_SIZE + TILE_SIZE / 2, row * TILE_SIZE + TILE_SIZE / 2, 'tile');
        }
      }
    }

    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);
  }

  private createPlayer() {
    const startX = (MAP_COLS / 2) * TILE_SIZE;
    const startY = (MAP_ROWS / 2) * TILE_SIZE;

    if (this.assetsLoaded) {
      this.player = this.physics.add.sprite(startX, startY, 'characters', 1);
      this.player.setScale(2);
      this.player.anims.play('idle-down');
    } else {
      this.player = this.physics.add.sprite(startX, startY, 'player-down');
    }

    this.player.setCollideWorldBounds(true);
    this.player.setDepth(10);
  }

  private createNpcs() {
    for (const def of NPC_DEFINITIONS) {
      const npc = (
        this.assetsLoaded
          ? this.physics.add.sprite(def.position.x, def.position.y, 'characters')
          : this.physics.add.sprite(def.position.x, def.position.y, 'npc')
      ) as NpcSprite;

      npc.npcId = def.id;
      npc.npcName = def.name;
      npc.setDepth(10);
      npc.setImmovable(true);

      if (this.assetsLoaded) {
        npc.setScale(2);
        npc.anims.play(`idle-${def.id}`);
      }

      this.add
        .text(def.position.x, def.position.y - 20, def.name, {
          fontSize: '8px',
          color: '#ffffff',
          backgroundColor: '#000000cc',
          padding: { x: 3, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(20);

      this.npcs.push(npc);
    }
  }

  private setupCamera() {
    const worldWidth = MAP_COLS * TILE_SIZE;
    const worldHeight = MAP_ROWS * TILE_SIZE;
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
  }

  private setupInput() {
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = {
      up: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
  }

  update() {
    this.handleMovement();
    this.checkNpcProximity();
  }

  private handleMovement() {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);

    const left = this.cursors.left.isDown || this.wasd.left.isDown;
    const right = this.cursors.right.isDown || this.wasd.right.isDown;
    const up = this.cursors.up.isDown || this.wasd.up.isDown;
    const down = this.cursors.down.isDown || this.wasd.down.isDown;

    if (left) body.setVelocityX(-PLAYER_SPEED);
    else if (right) body.setVelocityX(PLAYER_SPEED);

    if (up) body.setVelocityY(-PLAYER_SPEED);
    else if (down) body.setVelocityY(PLAYER_SPEED);

    if ((left || right) && (up || down)) {
      body.velocity.normalize().scale(PLAYER_SPEED);
    }

    const moving = left || right || up || down;

    if (this.assetsLoaded) {
      let animKey = 'idle-down';
      if (moving) {
        if (left) animKey = 'walk-left';
        else if (right) animKey = 'walk-right';
        else if (up) animKey = 'walk-up';
        else animKey = 'walk-down';
      }
      if (this.currentAnim !== animKey) {
        this.currentAnim = animKey;
        this.player.anims.play(animKey, true);
      }
    } else {
      if (left) this.setPlayerTexture('player-left');
      else if (right) this.setPlayerTexture('player-right');
      if (up) this.setPlayerTexture('player-up');
      else if (down) this.setPlayerTexture('player-down');
    }
  }

  private setPlayerTexture(key: string) {
    if (this.currentTexture !== key) {
      this.currentTexture = key;
      this.player.setTexture(key);
    }
  }

  private checkNpcProximity() {
    let closestNpc: NpcSprite | null = null;
    let closestDist = Infinity;

    for (const npc of this.npcs) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y);
      if (dist < NPC_PROXIMITY && dist < closestDist) {
        closestDist = dist;
        closestNpc = npc;
      }
    }

    if (closestNpc) {
      if (this.nearbyNpcId !== closestNpc.npcId) {
        this.nearbyNpcId = closestNpc.npcId;
        console.log(`[MapScene] npc:nearby → ${closestNpc.npcName}`);
        emitter.emit('npc:nearby', { npcId: closestNpc.npcId, npcName: closestNpc.npcName });
      }
    } else {
      if (this.nearbyNpcId !== null) {
        const prevId = this.nearbyNpcId;
        this.nearbyNpcId = null;
        console.log(`[MapScene] npc:left → ${prevId}`);
        emitter.emit('npc:left', { npcId: prevId });
      }
    }
  }
}
