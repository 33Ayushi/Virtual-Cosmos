import React, { useState, useCallback, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { connectSocket, disconnectSocket, getSocket } from './socket/socket';
import LoginScreen from './components/LoginScreen';
import CosmosCanvas from './components/CosmosCanvas';
import Sidebar from './components/Sidebar';
import BottomBar from './components/BottomBar';
import ChatPanel from './components/ChatPanel';
import { useMovement } from './hooks/useMovement';
import { useProximity } from './hooks/useProximity';
// ─── Persistent userId (survives page refresh) ────────────────────────────────
function getOrCreateUserId() {
  let uid = localStorage.getItem('cosmos-userId');
  if (!uid) { uid = uuidv4(); localStorage.setItem('cosmos-userId', uid); }
  return uid;
}

export default function App() {
  const [phase, setPhase] = useState('login'); // 'login' | 'cosmos'
  const [selfUser, setSelfUser] = useState(null);
  const [otherUsers, setOtherUsers] = useState([]); // array of { socketId, userId, username, x, y, color }

  // Active proximity connections
  const [connections, setConnections] = useState([]); // [{ socketId, userId, username, color }]
  const [activeRoomId, setActiveRoomId] = useState(null);
  const [messages, setMessages] = useState([]);

  // UI State
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const userIdRef = useRef(getOrCreateUserId());
  const selfUserRef = useRef(null);

  // ─── Movement ──────────────────────────────────────────────────────────────
  const handleMove = useCallback((x, y) => {
    getSocket().emit('user:move', { x, y });
    // Update local ref immediately for proximity check
    if (selfUserRef.current) {
      selfUserRef.current = { ...selfUserRef.current, x, y };
    }
  }, []);

  const { posRef, setPosition } = useMovement({
    enabled: phase === 'cosmos',
    onMove: handleMove,
  });

  // ─── Proximity callbacks ──────────────────────────────────────────────────
  const handleProximityConnect = useCallback((user) => {
    getSocket().emit('proximity:connect', { targetSocketId: user.socketId });
  }, []);

  const handleProximityDisconnect = useCallback((user) => {
    getSocket().emit('proximity:disconnect', { targetSocketId: user.socketId });
  }, []);

  useProximity({
    selfPos: posRef,
    otherUsers,
    onConnect: handleProximityConnect,
    onDisconnect: handleProximityDisconnect,
  });

  // ─── Socket event wiring ──────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'cosmos') return;

    const socket = getSocket();

    socket.on('user:self', (data) => {
      setSelfUser(data);
      selfUserRef.current = data;
      setPosition(data.x, data.y);
    });

    socket.on('users:list', (users) => {
      setOtherUsers(users);
    });

    socket.on('user:joined', (user) => {
      setOtherUsers(prev => {
        if (prev.find(u => u.socketId === user.socketId)) return prev;
        return [...prev, user];
      });
    });

    socket.on('user:moved', ({ socketId, x, y }) => {
      setOtherUsers(prev =>
        prev.map(u => u.socketId === socketId ? { ...u, x, y } : u)
      );
    });

    socket.on('user:left', ({ socketId }) => {
      setOtherUsers(prev => prev.filter(u => u.socketId !== socketId));
      setConnections(prev => prev.filter(c => c.socketId !== socketId));
      // Remove messages from that user if room closes
    });

    socket.on('chat:connected', ({ roomId, users }) => {
      setActiveRoomId(roomId);
      const others = users.filter(u => u.socketId !== socket.id);
      setConnections(prev => {
        const newConns = [...prev];
        for (const u of others) {
          if (!newConns.find(c => c.socketId === u.socketId)) newConns.push(u);
        }
        return newConns;
      });
    });

    socket.on('chat:disconnected', ({ roomId }) => {
      setActiveRoomId(null);
      setConnections([]);
      setMessages([]);
    });

    socket.on('chat:message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    socket.on('user:react', ({ socketId, emoji }) => {
      window.dispatchEvent(new CustomEvent('cosmos:react', { detail: { socketId, emoji } }));
    });

    return () => {
      socket.off('user:self');
      socket.off('users:list');
      socket.off('user:joined');
      socket.off('user:moved');
      socket.off('user:left');
      socket.off('chat:connected');
      socket.off('chat:disconnected');
      socket.off('chat:message');
      socket.off('user:react');
    };
  }, [phase, setPosition]);

  // ─── Join cosmos ──────────────────────────────────────────────────────────
  const handleJoin = useCallback((username) => {
    const socket = connectSocket();
    socket.emit('user:join', { userId: userIdRef.current, username });
    setPhase('cosmos');
  }, []);

  // ─── Send chat message ────────────────────────────────────────────────────
  const handleSendMessage = useCallback((message) => {
    if (!activeRoomId) return;
    getSocket().emit('chat:message', { roomId: activeRoomId, message });
  }, [activeRoomId]);

  // ─── Send reaction ────────────────────────────────────────────────────────
  const handleReact = useCallback((emoji) => {
    getSocket().emit('chat:react', { emoji });
    // Trigger local render instantly
    window.dispatchEvent(new CustomEvent('cosmos:react', { detail: { socketId: getSocket().id, emoji } }));
  }, []);

  // Open chat automatically when proximity connects if not already open
  useEffect(() => {
    if (connections.length > 0 && !isChatOpen) {
      setIsChatOpen(true);
    }
  }, [connections.length, isChatOpen]);

  // ─── Cleanup on unmount ───────────────────────────────────────────────────
  useEffect(() => {
    return () => disconnectSocket();
  }, []);

  // ─── Leave callback ───────────────────────────────────────────────────────
  const handleLeave = useCallback(() => {
    disconnectSocket();
    window.location.reload();
  }, []);

  // ─── Render ───────────────────────────────────────────────────────────────
  if (phase === 'login') {
    return <LoginScreen onJoin={handleJoin} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#1a1a2e', overflow: 'hidden' }}>
      
      {/* ── Main Content Area ────────────────────────────────────────── */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        
        {/* ── Left Sidebar (Gather-style) ────────────────────────────── */}
        <Sidebar 
          selfUser={selfUser} 
          otherUsers={otherUsers} 
          connections={connections} 
        />
        
        {/* ── Center: Cosmos Canvas ──────────────────────────────────── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <CosmosCanvas
            selfUser={selfUser}
            selfPos={posRef}
            otherUsers={otherUsers}
            connectionCount={connections.length}
            connections={connections}
            zoom={zoomLevel}
          />
          {/* Chat Panel Overlay */}
          {isChatOpen && (
            <div style={{
              position: 'absolute',
              right: 12,
              bottom: 12, // sits above bottom bar visually since bottom bar is outside this flex
              width: 320,
              height: '80%',
              maxHeight: 500,
              background: '#12122a',
              border: '1px solid #2d2d44',
              borderRadius: 12,
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              zIndex: 100,
              animation: 'fadeUp 0.3s ease-out'
            }}>
              <div style={{ padding: '12px 14px', borderBottom: '1px solid #2d2d44', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>Nearby Chat</span>
                <button onClick={() => setIsChatOpen(false)} style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer' }}>✕</button>
              </div>
              <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
                <ChatPanel
                  connections={connections}
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  selfUser={selfUser}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom Toolbar (Gather-style) ────────────────────────────── */}
      <BottomBar 
        selfUser={selfUser} 
        zoom={zoomLevel} 
        setZoom={setZoomLevel} 
        isChatOpen={isChatOpen} 
        setIsChatOpen={setIsChatOpen} 
        onLeave={handleLeave} 
        onReact={handleReact}
      />
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </div>
  );
}
