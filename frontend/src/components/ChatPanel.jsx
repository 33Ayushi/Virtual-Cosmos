import React, { useEffect, useRef, useState } from 'react';

export default function ChatPanel({ connections, messages, onSendMessage, selfUser }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const isOpen = connections.length > 0;

  return (
    <div
      className={`flex flex-col h-full transition-all duration-300 ${
        isOpen ? 'chat-panel-enter' : ''
      }`}
      style={{ minWidth: 0 }}
    >
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e2a4a]">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isOpen ? 'bg-green-400 conn-pulse' : 'bg-[#475569]'}`} />
          <span className="font-semibold text-[#e2e8f0] text-sm font-['Orbitron']">
            {isOpen ? 'Proximity Chat' : 'No Connection'}
          </span>
        </div>
        {isOpen && (
          <span className="text-xs text-[#818cf8] bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">
            {connections.length} connected
          </span>
        )}
      </div>

      {/* ── Connected users ──────────────────────────────────────────── */}
      {isOpen && (
        <div className="px-4 py-2 border-b border-[#1e2a4a] flex gap-2 flex-wrap">
          {connections.map(conn => (
            <div
              key={conn.socketId}
              className="flex items-center gap-1.5 text-xs px-2 py-1 rounded-full border"
              style={{
                background: conn.color + '18',
                borderColor: conn.color + '50',
                color: conn.color,
              }}
            >
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: conn.color }} />
              {conn.username}
            </div>
          ))}
        </div>
      )}

      {/* ── Messages area ────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
        {!isOpen ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-[#1e2a4a] flex items-center justify-center text-3xl">
              📡
            </div>
            <div>
              <p className="text-[#94a3b8] text-sm font-medium">Move close to someone</p>
              <p className="text-[#475569] text-xs mt-1">Chat opens automatically within 120px</p>
            </div>
            <div className="flex flex-col gap-1 text-xs text-[#475569]">
              <span>⬆ W / ↑ — Up</span>
              <span>⬇ S / ↓ — Down</span>
              <span>⬅ A / ← — Left</span>
              <span>➡ D / → — Right</span>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-center">
            <span className="text-3xl">👋</span>
            <p className="text-[#94a3b8] text-sm">Say hello!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isSelf = msg.userId === selfUser?.userId;
            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] msg-anim ${isSelf ? 'ml-auto items-end' : 'mr-auto items-start'}`}
              >
                {!isSelf && (
                  <span className="text-[10px] text-[#64748b] mb-0.5 px-1">
                    {msg.username}
                  </span>
                )}
                <div
                  className={`px-3 py-2 rounded-xl text-sm leading-relaxed ${
                    isSelf
                      ? 'bg-indigo-600/40 border border-indigo-500/30 text-white rounded-br-sm'
                      : 'bg-[#0a0f1f] border border-[#1e2a4a] text-[#e2e8f0] rounded-bl-sm'
                  }`}
                  style={!isSelf ? { borderLeftColor: msg.color + '60' } : {}}
                >
                  {msg.message}
                </div>
                <span className="text-[9px] text-[#475569] mt-0.5 px-1">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Input bar ────────────────────────────────────────────────── */}
      <form
        onSubmit={handleSend}
        className="px-4 py-3 border-t border-[#1e2a4a] flex gap-2"
      >
        <input
          id="chat-input"
          className="cosmos-input flex-1 text-sm"
          placeholder={isOpen ? 'Type a message…' : 'Move near someone…'}
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={!isOpen}
          autoComplete="off"
        />
        <button
          id="chat-send-btn"
          type="submit"
          className="cosmos-btn px-3 py-2 text-sm"
          disabled={!isOpen || !input.trim()}
        >
          ➤
        </button>
      </form>
    </div>
  );
}
