import mitt from 'mitt';
import type { GameEvents } from '@/types';

// mitt requires Record<string, unknown> index signature — we wrap it with typed helpers
const _emitter = mitt<Record<string, unknown>>();

type Handler<T> = (event: T) => void;

export const emitter = {
  on<K extends keyof GameEvents>(type: K, handler: Handler<GameEvents[K]>): void {
    _emitter.on(type as string, handler as Handler<unknown>);
  },
  off<K extends keyof GameEvents>(type: K, handler?: Handler<GameEvents[K]>): void {
    _emitter.off(type as string, handler as Handler<unknown> | undefined);
  },
  emit<K extends keyof GameEvents>(
    ...args: GameEvents[K] extends undefined | void
      ? [type: K]
      : [type: K, event: GameEvents[K]]
  ): void {
    _emitter.emit(args[0] as string, args[1]);
  },
};
