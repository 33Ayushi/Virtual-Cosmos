import React, { useState } from 'react';

const ADJECTIVES = ['Cosmic', 'Stellar', 'Nova', 'Nebula', 'Quantum', 'Orbital', 'Astral', 'Lunar'];
const NOUNS = ['Explorer', 'Voyager', 'Drifter', 'Pioneer', 'Navigator', 'Wanderer', 'Ranger', 'Scout'];

function randomName() {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${adj} ${noun}`;
}

export default function LoginScreen({ onJoin }) {
  const [username, setUsername] = useState(randomName());
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    setLoading(true);
    setTimeout(() => onJoin(username.trim()), 400);
  };

  return (
    <div className="login-bg h-full flex flex-col items-center justify-center">
      {/* Animated stars background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 80 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: Math.random() * 2 + 1 + 'px',
              height: Math.random() * 2 + 1 + 'px',
              top: Math.random() * 100 + '%',
              left: Math.random() * 100 + '%',
              opacity: Math.random() * 0.6 + 0.1,
              animation: `twinkle ${Math.random() * 3 + 2}s ease-in-out infinite`,
              animationDelay: Math.random() * 3 + 's',
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 w-full max-w-md px-6">
        {/* Logo */}
        <div className="text-center">
          <div className="text-6xl mb-4" style={{ filter: 'drop-shadow(0 0 20px rgba(129,140,248,0.6))' }}>
            🌌
          </div>
          <h1 className="text-4xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400"
              style={{ fontFamily: 'Orbitron, monospace' }}>
            VIRTUAL COSMOS
          </h1>
          <p className="mt-2 text-[#64748b] text-sm">
            A real-time proximity-based virtual office
          </p>
        </div>

        {/* Features preview */}
        <div className="grid grid-cols-3 gap-3 w-full">
          {[
            { icon: '🎮', label: 'Move Freely', desc: 'WASD controls' },
            { icon: '📡', label: 'Proximity', desc: 'Auto-connect chat' },
            { icon: '💬', label: 'Chat', desc: 'Real-time messages' },
          ].map(f => (
            <div key={f.label} className="cosmos-panel p-3 text-center">
              <div className="text-2xl mb-1">{f.icon}</div>
              <p className="text-xs font-semibold text-[#e2e8f0]">{f.label}</p>
              <p className="text-[10px] text-[#475569]">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="cosmos-panel p-6 w-full flex flex-col gap-4"
              style={{ boxShadow: '0 0 40px rgba(129,140,248,0.15)' }}>
          <div>
            <label className="text-xs font-semibold text-[#94a3b8] block mb-2" htmlFor="username-input">
              YOUR COSMONAUT NAME
            </label>
            <input
              id="username-input"
              className="cosmos-input w-full text-base"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Enter your name…"
              maxLength={20}
              autoFocus
            />
          </div>
          <button
            id="enter-cosmos-btn"
            type="submit"
            disabled={loading || !username.trim()}
            className="cosmos-btn py-3 text-base relative overflow-hidden"
            style={{
              background: loading ? '#4f46e5' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
            }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Entering Cosmos…
              </span>
            ) : (
              '🚀 Enter the Cosmos'
            )}
          </button>
        </form>

        <p className="text-[#475569] text-xs text-center">
          Open in multiple tabs to simulate multiple users
        </p>
      </div>
    </div>
  );
}
