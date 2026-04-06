import React, { useEffect, useRef, useCallback } from 'react';
import { usePixiCanvas, ROOM_ZONES } from '../canvas/usePixiCanvas';
import VideoPopup from './VideoPopup';

function getCurrentZone(x, y) {
  for (const zone of ROOM_ZONES) {
    if (x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h) {
      return zone.label;
    }
  }
  return null;
}

export default function CosmosCanvas({ selfUser, selfPos, otherUsers, connectionCount, connections, zoom }) {
  const containerRef = useRef(null);
  const { updateSelfPosition } = usePixiCanvas({ containerRef, selfUser, otherUsers, zoom, selfPos });

  // sizeCanvas was removed to prevent WebGL context destruction.
  // The ResizeObserver in usePixiCanvas.js handles responsive sizing correctly.

  // Poll position at 60fps
  useEffect(() => {
    if (!selfPos) return;
    const id = setInterval(() => {
      if (selfPos.current) updateSelfPosition(selfPos.current.x, selfPos.current.y);
    }, 16);
    return () => clearInterval(id);
  }, [selfPos, updateSelfPosition]);

  const pos = selfPos?.current || { x: 0, y: 0 };
  const currentZone = getCurrentZone(pos.x, pos.y);

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#e8d5a0' }}
    >
      {/* PixiJS will append its auto-generated <canvas> here */}

      {/* Video popup (Gather-style) */}
      <VideoPopup connections={connections || []} selfUser={selfUser} />

      {/* Top-right mini info */}
      <div style={{
        position: 'absolute',
        top: 10,
        right: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        pointerEvents: 'none',
      }}>
        {/* Compass */}
        <div style={{
          background: 'rgba(26,26,46,0.85)',
          border: '1px solid #2d2d44',
          borderRadius: 8,
          padding: '6px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 16,
        }}>
          🧭
        </div>
        {/* + Zoom */}
        <div style={{ background: 'rgba(26,26,46,0.85)', border: '1px solid #2d2d44', borderRadius: 8, padding: '4px 8px', textAlign: 'center' }}>
          <div style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.2 }}>+</div>
          <div style={{ color: '#94a3b8', fontSize: 9, marginTop: 2 }}>100%</div>
          <div style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.2 }}>−</div>
        </div>
        {/* Settings */}
        <div style={{ background: 'rgba(26,26,46,0.85)', border: '1px solid #2d2d44', borderRadius: 8, padding: '6px 8px', textAlign: 'center', fontSize: 14 }}>
          ⚙️
        </div>
      </div>

      {/* Zone badge */}
      {currentZone && (
        <div style={{
          position: 'absolute',
          bottom: 10,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(26,26,46,0.9)',
          border: '1px solid #4d4d6e',
          borderRadius: 20,
          padding: '4px 14px',
          fontSize: 11,
          color: '#e2e8f0',
          fontWeight: 600,
          fontFamily: 'Inter, sans-serif',
          pointerEvents: 'none',
        }}>
          📍 {currentZone}
        </div>
      )}

      {/* Controls hint */}
      <div style={{
        position: 'absolute',
        bottom: 10,
        left: 10,
        background: 'rgba(26, 26, 46, 0.82)',
        border: '1px solid #2d2d44',
        borderRadius: 8,
        padding: '6px 10px',
        pointerEvents: 'none',
      }}>
        <p style={{ margin: 0, color: '#64748b', fontSize: 10, fontFamily: 'Inter, sans-serif' }}>
          Move: <span style={{ color: '#818cf8' }}>WASD</span> or <span style={{ color: '#818cf8' }}>Arrow Keys</span>
        </p>
      </div>
    </div>
  );
}
