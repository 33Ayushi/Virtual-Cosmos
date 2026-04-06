import { useEffect, useRef, useCallback } from 'react';
import { WORLD_W, WORLD_H, SPEED } from '../canvas/usePixiCanvas';

const KEYS = {
  ArrowUp: 'up', w: 'up', W: 'up',
  ArrowDown: 'down', s: 'down', S: 'down',
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
};

export function useMovement({ enabled, onMove }) {
  const keysDown = useRef(new Set());
  const rafRef = useRef(null);
  const posRef = useRef({ x: 400, y: 300 });
  const lastEmitRef = useRef(0);

  const startLoop = useCallback(() => {
    const loop = () => {
      let { x, y } = posRef.current;
      let moved = false;

      if (keysDown.current.has('up'))    { y -= SPEED; moved = true; }
      if (keysDown.current.has('down'))  { y += SPEED; moved = true; }
      if (keysDown.current.has('left'))  { x -= SPEED; moved = true; }
      if (keysDown.current.has('right')) { x += SPEED; moved = true; }

      if (moved) {
        // Clamp within world bounds (with avatar margin)
        x = Math.max(25, Math.min(WORLD_W - 25, x));
        y = Math.max(25, Math.min(WORLD_H - 25, y));
        posRef.current = { x, y };
        
        const now = Date.now();
        if (now - lastEmitRef.current > 50) {
          onMove(x, y);
          lastEmitRef.current = now;
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  }, [onMove]);

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (e) => {
      const dir = KEYS[e.key];
      if (dir) {
        e.preventDefault();
        keysDown.current.add(dir);
      }
    };
    const onKeyUp = (e) => {
      const dir = KEYS[e.key];
      if (dir) keysDown.current.delete(dir);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    startLoop();

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [enabled, startLoop]);

  const setPosition = useCallback((x, y) => {
    posRef.current = { x, y };
  }, []);

  return { posRef, setPosition };
}
