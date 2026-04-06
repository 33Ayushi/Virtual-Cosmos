import React from 'react';

export default function Sidebar({ selfUser, otherUsers, connections }) {
  const allUsers = selfUser
    ? [{ ...selfUser, isSelf: true }, ...otherUsers.map(u => ({ ...u, isSelf: false }))]
    : otherUsers.map(u => ({ ...u, isSelf: false }));

  return (
    <div style={{
      width: 220,
      flexShrink: 0,
      background: '#1a1a2e',
      borderRight: '1px solid #2d2d44',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      fontFamily: 'Inter, sans-serif',
    }}>
      {/* Space name */}
      <div style={{
        padding: '12px 14px',
        borderBottom: '1px solid #2d2d44',
        background: '#12122a',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        <span style={{ fontSize: 18 }}>🌌</span>
        <div>
          <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#e2e8f0', letterSpacing: '0.05em' }}>
            Virtual Cosmos
          </p>
          <p style={{ margin: 0, fontSize: 10, color: '#64748b' }}>
            {allUsers.length} online
          </p>
        </div>
      </div>

      {/* Search */}
      <div style={{ padding: '10px 12px', borderBottom: '1px solid #2d2d44' }}>
        <div style={{
          background: '#0d0d20',
          border: '1px solid #2d2d44',
          borderRadius: 6,
          padding: '6px 10px',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}>
          <span style={{ fontSize: 12, color: '#64748b' }}>🔍</span>
          <span style={{ fontSize: 11, color: '#475569' }}>Search</span>
          <span style={{ marginLeft: 'auto', fontSize: 10, color: '#334155', background: '#1e293b', padding: '1px 5px', borderRadius: 3 }}>⌘K</span>
        </div>
      </div>

      {/* Nav items */}
      <div style={{ borderBottom: '1px solid #2d2d44', padding: '6px 0' }}>
        {['🎯 Activities', '💬 Recent Conversations', '📅 Today\'s Calendar'].map(item => (
          <div key={item} style={{
            padding: '7px 14px',
            fontSize: 11,
            color: '#94a3b8',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
            onMouseEnter={e => e.currentTarget.style.background = '#252540'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            {item}
          </div>
        ))}
      </div>

      {/* Rooms */}
      <div style={{ padding: '8px 14px 4px', fontSize: 10, fontWeight: 700, color: '#475569', letterSpacing: '0.08em' }}>
        ROOMS
      </div>
      <div style={{ padding: '2px 8px 8px', borderBottom: '1px solid #2d2d44' }}>
        <div style={{ padding: '5px 6px', fontSize: 11, color: '#64748b', cursor: 'pointer', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 6 }}
          onMouseEnter={e => e.currentTarget.style.background = '#252540'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <span>📞</span> Start New Call
        </div>
        <div style={{ padding: '5px 6px', fontSize: 11, color: '#818cf8', cursor: 'pointer', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 6, background: '#1e1e3a' }}>
          <span>🏠</span> Main Space
          {selfUser && <span style={{ marginLeft: 'auto', fontSize: 9, background: '#4ade80', color: '#000', borderRadius: 8, padding: '1px 5px' }}>{allUsers.length}</span>}
        </div>
      </div>

      {/* Team list */}
      <div style={{ padding: '8px 14px 4px', fontSize: 10, fontWeight: 700, color: '#475569', letterSpacing: '0.08em' }}>
        TEAM
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px 8px' }}>
        {allUsers.map(user => {
          const isConnected = connections.some(c => c.socketId === user.socketId);
          return (
            <div
              key={user.socketId || 'self'}
              style={{
                padding: '5px 6px',
                borderRadius: 5,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                marginBottom: 2,
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#252540'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {/* Avatar circle */}
              <div style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: user.color || '#818cf8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 700,
                color: '#fff',
                flexShrink: 0,
                boxShadow: user.isSelf ? `0 0 0 2px white` : 'none',
                position: 'relative',
              }}>
                {user.username?.charAt(0).toUpperCase()}
                {/* Online dot */}
                <div style={{
                  position: 'absolute',
                  bottom: -1,
                  right: -1,
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: isConnected ? '#818cf8' : '#4ade80',
                  border: '1.5px solid #1a1a2e',
                }} />
              </div>
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 11, color: '#e2e8f0', fontWeight: user.isSelf ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user.username}{user.isSelf && ' (me)'}
                </p>
                <p style={{ margin: 0, fontSize: 9, color: isConnected ? '#818cf8' : '#64748b' }}>
                  {isConnected ? '🔗 Nearby' : 'Space'}
                </p>
              </div>
              <span style={{ marginLeft: 'auto', fontSize: 9, color: '#475569', flexShrink: 0 }}>GUEST</span>
            </div>
          );
        })}
      </div>

      {/* Offline section */}
      <div style={{ padding: '6px 14px', borderTop: '1px solid #2d2d44', fontSize: 10, fontWeight: 700, color: '#374151' }}>
        OFFLINE
      </div>
    </div>
  );
}
