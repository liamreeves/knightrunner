// ─────────────────────────────────────────────────
//  Knight Runner — Game Loop Hook
//  Uses requestAnimationFrame for consistent 60fps ticking
// ─────────────────────────────────────────────────
import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';

export function useGameLoop() {
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const tick = useGameStore((s) => s.tick);
  const status = useGameStore((s) => s.status);

  useEffect(() => {
    if (status !== 'playing') {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const loop = (timestamp: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = timestamp;
      }
      const deltaMs = Math.min(timestamp - lastTimeRef.current, 50); // cap at 50ms
      lastTimeRef.current = timestamp;

      tick(deltaMs);

      rafRef.current = requestAnimationFrame(loop);
    };

    lastTimeRef.current = 0;
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [status, tick]);
}
