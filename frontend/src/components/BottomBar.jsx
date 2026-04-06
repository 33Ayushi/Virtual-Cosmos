import React, { useState } from 'react';

export default function BottomBar({ selfUser, onLeave, zoom, setZoom, isChatOpen, setIsChatOpen, onAction, onReact }) {
  const [muted, setMuted] = useState(true);
  const [camOff, setCamOff] = useState(true);
  const [clickScale, setClickScale] = useState(null);
  
  // Popovers
  const [showReactMenu, setShowReactMenu] = useState(false);
  const [showActionMenu, setShowActionMenu] = useState(false);

  const handleBtnClick = (name, action) => {
    setClickScale(name);
    setTimeout(() => setClickScale(null), 100);
    if (action) action();
  };

  const BtnStyle = (name, active = false, danger = false) => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 3,
    padding: '6px 12px',
    borderRadius: 8,
    cursor: 'pointer',
    background: danger ? '#ef4444' : active ? 'rgba(129,140,248,0.2)' : 'transparent',
    border: 'none',
    color: active ? '#818cf8' : danger ? '#fff' : '#94a3b8',
    transition: 'all 0.15s',
    minWidth: 54,
    transform: clickScale === name ? 'scale(0.9)' : 'scale(1)',
  });

  return (
    <div style={{
      height: 64,
      background: '#12122a',
      borderTop: '1px solid #2d2d44',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 12px',
      flexShrink: 0,
      fontFamily: 'Inter, sans-serif',
      zIndex: 300,
    }}>
      {/* Left: Self user */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 180 }}>
        {selfUser && (
          <>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: selfUser.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
              fontWeight: 700,
              color: '#fff',
              border: '2px solid white',
              flexShrink: 0,
            }}>
              {selfUser.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: '#e2e8f0' }}>{selfUser.username}</p>
              <p style={{ margin: 0, fontSize: 10, color: '#4ade80' }}>● Online</p>
            </div>
          </>
        )}
      </div>

      {/* Center: Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {/* Mic */}
        <button style={BtnStyle('mic', !muted)} onClick={() => handleBtnClick('mic', () => setMuted(m => !m))}
          onMouseEnter={e => e.currentTarget.style.background = muted ? 'rgba(255,255,255,0.07)' : 'rgba(129,140,248,0.3)'}
          onMouseLeave={e => e.currentTarget.style.background = muted ? 'transparent' : 'rgba(129,140,248,0.2)'}
        >
          <span style={{ fontSize: 18 }}>{muted ? '🔇' : '🎙️'}</span>
          <span style={{ fontSize: 9 }}>{muted ? 'Unmute' : 'Mute'}</span>
        </button>

        {/* Camera */}
        <button style={BtnStyle('cam', !camOff)} onClick={() => handleBtnClick('cam', () => setCamOff(c => !c))}
          onMouseEnter={e => e.currentTarget.style.background = camOff ? 'rgba(255,255,255,0.07)' : 'rgba(129,140,248,0.3)'}
          onMouseLeave={e => e.currentTarget.style.background = camOff ? 'transparent' : 'rgba(129,140,248,0.2)'}
        >
          <span style={{ fontSize: 18 }}>{camOff ? '📷' : '📹'}</span>
          <span style={{ fontSize: 9 }}>{camOff ? 'Camera' : 'Stop'}</span>
        </button>

        {/* Share */}
        <button style={BtnStyle('share', false)} onClick={() => handleBtnClick('share', onAction)}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <span style={{ fontSize: 18 }}>🖥️</span>
          <span style={{ fontSize: 9 }}>Share</span>
        </button>

        <div style={{ width: 1, height: 30, background: '#2d2d44', margin: '0 4px' }} />

        {/* Hand */}
        <button style={BtnStyle('hand', false)} onClick={() => handleBtnClick('hand', () => onReact && onReact('✋'))}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <span style={{ fontSize: 18 }}>✋</span>
          <span style={{ fontSize: 9 }}>Hand</span>
        </button>

        {/* React */}
        <div style={{ position: 'relative' }}>
          <button style={BtnStyle('react', showReactMenu)} onClick={() => handleBtnClick('react', () => setShowReactMenu(!showReactMenu))}
            onMouseEnter={e => e.currentTarget.style.background = showReactMenu ? 'rgba(129,140,248,0.3)' : 'rgba(255,255,255,0.07)'}
            onMouseLeave={e => e.currentTarget.style.background = showReactMenu ? 'rgba(129,140,248,0.2)' : 'transparent'}
          >
            <span style={{ fontSize: 18 }}>🔥</span>
            <span style={{ fontSize: 9 }}>React</span>
          </button>
          
          {showReactMenu && (
            <div style={{ position: 'absolute', bottom: '110%', left: '50%', transform: 'translateX(-50%)', background: '#1e293b', padding: '6px 8px', borderRadius: 12, display: 'flex', gap: 6, border: '1px solid #334155', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', zIndex: 100 }}>
              {['👍', '❤️', '🔥', '🎉'].map(emoji => (
                <button key={emoji} style={{ background: 'transparent', border: 'none', fontSize: 22, cursor: 'pointer', transition: 'transform 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.2)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                  onClick={() => { onReact && onReact(emoji); setShowReactMenu(false); }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ width: 1, height: 30, background: '#2d2d44', margin: '0 4px' }} />

        {/* Chat */}
        <button style={BtnStyle('chat', isChatOpen)} onClick={() => handleBtnClick('chat', () => setIsChatOpen(!isChatOpen))}
          onMouseEnter={e => e.currentTarget.style.background = isChatOpen ? 'rgba(129,140,248,0.3)' : 'rgba(255,255,255,0.07)'}
          onMouseLeave={e => e.currentTarget.style.background = isChatOpen ? 'rgba(129,140,248,0.2)' : 'transparent'}
        >
          <span style={{ fontSize: 18 }}>💬</span>
          <span style={{ fontSize: 9 }}>Chat</span>
        </button>

        {/* Action */}
        <div style={{ position: 'relative' }}>
          <button style={BtnStyle('action', showActionMenu)} onClick={() => handleBtnClick('action', () => setShowActionMenu(!showActionMenu))}
            onMouseEnter={e => e.currentTarget.style.background = showActionMenu ? 'rgba(129,140,248,0.3)' : 'rgba(255,255,255,0.07)'}
            onMouseLeave={e => e.currentTarget.style.background = showActionMenu ? 'rgba(129,140,248,0.2)' : 'transparent'}
          >
            <span style={{ fontSize: 18 }}>⚡</span>
            <span style={{ fontSize: 9 }}>Action</span>
          </button>
          
          {showActionMenu && (
            <div style={{ position: 'absolute', bottom: '110%', left: '50%', transform: 'translateX(-50%)', background: '#1e293b', padding: '6px', borderRadius: 8, display: 'flex', flexDirection: 'column', gap: 4, width: 140, border: '1px solid #334155', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', zIndex: 100 }}>
              {['Wave 👋', 'Greet 💬', 'Join Discussion 🎤', 'Invite ✉️'].map(action => (
                <button key={action} style={{ background: 'transparent', border: 'none', color: '#e2e8f0', fontSize: 11, padding: '6px 12px', textAlign: 'left', borderRadius: 4, cursor: 'pointer', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(129,140,248,0.2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  onClick={() => { onReact && onReact(action.split(' ')[1]); setShowActionMenu(false); }}
                >
                  {action}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Leave */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 180, justifyContent: 'flex-end' }}>
        {/* Zoom */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, color: '#64748b', fontSize: 10 }}>
          <div style={{ display: 'flex', gap: 2 }}>
            <button onClick={() => setZoom(z => Math.min(2, z + 0.1))} style={{ background: '#1e293b', border: 'none', color: '#94a3b8', borderRadius: 4, width: 22, height: 22, cursor: 'pointer', fontSize: 12 }}>+</button>
            <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} style={{ background: '#1e293b', border: 'none', color: '#94a3b8', borderRadius: 4, width: 22, height: 22, cursor: 'pointer', fontSize: 12 }}>−</button>
          </div>
          <span>{Math.round(zoom * 100)}%</span>
        </div>

        <button style={{ ...BtnStyle('leave', false, true), flexDirection: 'row', gap: 4, padding: '8px 14px' }}
          onMouseEnter={e => e.currentTarget.style.background = '#dc2626'}
          onMouseLeave={e => e.currentTarget.style.background = '#ef4444'}
          onClick={onLeave}
        >
          <span style={{ fontSize: 14 }}>🚪</span>
          <span style={{ fontSize: 11, fontWeight: 600 }}>Leave</span>
        </button>
      </div>
    </div>
  );
}
