import React from 'react';

/**
 * Appears when two users are in proximity — mimics Gather.town's interaction popup.
 */
export default function VideoPopup({ connections, selfUser }) {
  if (!connections.length) return null;

  const BtnStyle = {
    background: 'rgba(255,255,255,0.1)',
    border: 'none',
    color: '#fff',
    padding: '6px 12px',
    borderRadius: 6,
    fontSize: 11,
    cursor: 'pointer',
    fontFamily: 'Inter, sans-serif',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    fontWeight: 500,
    transition: 'background 0.2s',
  };

  const IconBtnStyle = {
    ...BtnStyle,
    padding: '6px 8px',
  };

  return (
    <div style={{
      position: 'absolute',
      top: 20,
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      zIndex: 200,
      animation: 'slideDownFade 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      pointerEvents: 'none',
    }}>
      
      {/* Video Bubbles Container */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        {/* Self tile */}
        <div style={{
          width: 140, height: 90,
          background: '#374151', borderRadius: 8,
          position: 'relative', overflow: 'hidden',
          border: '1.5px solid rgba(255,255,255,0.1)',
          boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: 32, opacity: 0.5 }}>📸</div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.6)', padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 9, color: '#fff', fontWeight: 600 }}>{selfUser?.username || 'You'}</span>
            <div style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: '#4ade80' }} />
          </div>
        </div>

        {/* Other user tiles */}
        {connections.map(conn => (
          <div key={conn.socketId} style={{
            width: 140, height: 90,
            borderRadius: 8, position: 'relative', overflow: 'hidden',
            border: `1.5px solid ${conn.color}`,
            background: `linear-gradient(135deg, ${conn.color}22, ${conn.color}44)`,
            boxShadow: `0 4px 16px ${conn.color}33`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{
              width: 48, height: 48, borderRadius: '50%', background: conn.color,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, fontWeight: 700, color: '#fff',
              border: '2px solid rgba(255,255,255,0.4)',
            }}>
              {conn.username?.charAt(0).toUpperCase()}
            </div>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.6)', padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: 9, color: '#fff', fontWeight: 600 }}>{conn.username}</span>
              <div style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: conn.color }} />
            </div>
          </div>
        ))}
      </div>

      {/* Interaction Card */}
      <div style={{
        background: '#1a1a2e',
        borderRadius: 12,
        padding: '12px 16px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
        border: '1px solid #2d2d44',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        fontFamily: 'Inter, sans-serif',
        pointerEvents: 'auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ 
            width: 32, height: 32, borderRadius: '50%', 
            background: connections[0]?.color || '#818cf8', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', 
            fontSize: 14, fontWeight: 700, color: '#fff' 
          }}>
            {connections[0]?.username?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600 }}>{connections[0]?.username}</span>
              {connections.length > 1 && <span style={{ color: '#94a3b8', fontSize: 11 }}>+ {connections.length - 1} more</span>}
              <span style={{ background: '#334155', color: '#cbd5e1', fontSize: 9, padding: '2px 6px', borderRadius: 10 }}>Guest</span>
            </div>
            <span style={{ color: '#94a3b8', fontSize: 10 }}>Nearby</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button style={{ ...BtnStyle, background: 'rgba(129,140,248,0.2)', color: '#818cf8' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(129,140,248,0.3)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(129,140,248,0.2)'}
          >
            ↪ Talk now
          </button>
          <button style={BtnStyle}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          >
            💬 Message
          </button>
          <button style={IconBtnStyle}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          >
            👋
          </button>
          <button style={IconBtnStyle}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          >
            🔔
          </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideDownFade {
          from { opacity: 0; transform: translate(-50%, -15px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
      `}} />
    </div>
  );
}
