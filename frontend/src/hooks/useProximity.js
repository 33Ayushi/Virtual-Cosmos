import { useEffect, useRef, useCallback } from 'react';
import { PROXIMITY_RADIUS } from '../canvas/usePixiCanvas';

/**
 * Core proximity detection hook.
 * Runs on every animation frame, computes √((x2-x1)² + (y2-y1)²) for all other users.
 * Fires onConnect when d < PROXIMITY_RADIUS, onDisconnect when d >= PROXIMITY_RADIUS.
 */
export function useProximity({ selfPos, otherUsers, onConnect, onDisconnect }) {
  // track which users are currently in proximity
  const connectedRef = useRef(new Set()); // Set of socketIds currently connected
  const rafRef = useRef(null);

  const checkProximity = useCallback(() => {
    if (!selfPos.current) return;
    const { x: sx, y: sy } = selfPos.current;

    for (const user of otherUsers) {
      const dx = user.x - sx;
      const dy = user.y - sy;
      const distance = Math.sqrt(dx * dx + dy * dy);

      const wasConnected = connectedRef.current.has(user.socketId);

      if (distance < PROXIMITY_RADIUS && !wasConnected) {
        // → connect chat
        connectedRef.current.add(user.socketId);
        onConnect(user);
      } else if (distance >= PROXIMITY_RADIUS && wasConnected) {
        // → disconnect chat
        connectedRef.current.delete(user.socketId);
        onDisconnect(user);
      }
    }

    // Remove entries for users who left entirely
    for (const sid of connectedRef.current) {
      if (!otherUsers.find(u => u.socketId === sid)) {
        connectedRef.current.delete(sid);
      }
    }
  }, [otherUsers, onConnect, onDisconnect]);

  useEffect(() => {
    const loop = () => {
      checkProximity();
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [checkProximity]);

  return { connectedRef };
}
