// This file is intentionally free of top-level Phaser imports.
// Phaser is loaded asynchronously inside useEffect.

export function createPhaserConfig(
  parent: HTMLElement,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  scenes: any[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): any {
  return {
    type: 2, // Phaser.AUTO = 2
    parent,
    width: 640,
    height: 480,
    backgroundColor: '#1a1a2e',
    scene: scenes,
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: 0, x: 0 },
        debug: process.env.NODE_ENV === 'development',
      },
    },
    render: {
      pixelArt: true,
      antialias: false,
    },
  };
}
