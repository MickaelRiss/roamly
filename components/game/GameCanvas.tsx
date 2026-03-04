'use client';

import { useEffect, useRef } from 'react';

export function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gameRef = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    let destroyed = false;

    async function initPhaser() {
      // Phaser must only be imported client-side
      const Phaser = (await import('phaser')).default;
      const { BootScene } = await import('@/phaser/scenes/BootScene');
      const { MapScene } = await import('@/phaser/scenes/MapScene');
      const { createPhaserConfig } = await import('@/phaser/config');

      if (destroyed || !containerRef.current) return;

      const config = createPhaserConfig(containerRef.current, [BootScene, MapScene]);
      // Override type with actual Phaser enum now that we have it
      config.type = Phaser.AUTO;

      gameRef.current = new Phaser.Game(config);
    }

    initPhaser().catch(console.error);

    return () => {
      destroyed = true;
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="rounded-lg overflow-hidden border border-zinc-700"
      style={{ width: 640, height: 480, maxWidth: '100%' }}
    />
  );
}
