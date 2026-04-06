import React from 'react';

export default function HUD({ selfUser, onlineCount, connectionCount, currentZone }) {
  return (
    <div className="absolute top-3 left-3 flex flex-col gap-2 pointer-events-none z-10">
      {/* User card */}
      {selfUser && (
        <div className="cosmos-panel px-3 py-2 flex items-center gap-2.5 glow-ring">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
            style={{ background: selfUser.color }}
          >
            {selfUser.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-xs font-semibold text-[#e2e8f0]">{selfUser.username}</p>
            <p className="text-[10px] text-[#64748b]">You</p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="cosmos-panel px-3 py-2 flex flex-col gap-1">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-[#64748b]">🌐 Online</span>
          <span className="text-[#818cf8] font-semibold">{onlineCount}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-[#64748b]">🔗 Connected</span>
          <span className={`font-semibold ${connectionCount > 0 ? 'text-green-400' : 'text-[#475569]'}`}>
            {connectionCount}
          </span>
        </div>
        {currentZone && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#64748b]">📍 Zone</span>
            <span className="text-[#f472b6] font-medium">{currentZone}</span>
          </div>
        )}
      </div>
    </div>
  );
}
