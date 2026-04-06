const User = require('./models/User');

// In-memory store for fast real-time access (no DB latency in the game loop)
const onlineUsers = new Map(); // socketId -> { userId, username, x, y, color, room, connections }

const AVATAR_COLORS = [
  '#818cf8', '#f472b6', '#34d399', '#fbbf24',
  '#60a5fa', '#a78bfa', '#fb7185', '#4ade80',
];

function getRandomColor() {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
}

function getRandomSpawnPosition() {
  return {
    x: 200 + Math.random() * 600,
    y: 150 + Math.random() * 400,
  };
}

function setupSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`[+] Socket connected: ${socket.id}`);

    // ─── JOIN (user authenticates) ───────────────────────────────────────
    socket.on('user:join', async ({ userId, username }) => {
      const pos = getRandomSpawnPosition();
      const color = getRandomColor();

      const userData = {
        userId,
        socketId: socket.id,
        username: username || 'Cosmonaut',
        x: pos.x,
        y: pos.y,
        color,
        room: 'main',
        connections: [],
      };

      onlineUsers.set(socket.id, userData);

      // Persist to DB (upsert)
      try {
        await User.findOneAndUpdate(
          { userId },
          { socketId: socket.id, username: userData.username, x: pos.x, y: pos.y, color, lastSeen: new Date() },
          { upsert: true, new: true }
        );
      } catch (e) {
        console.warn('DB upsert skipped (MongoDB not connected):', e.message);
      }

      // Send this user their own data
      socket.emit('user:self', userData);

      // Send current user list (excluding self)
      const others = [];
      for (const [sid, u] of onlineUsers) {
        if (sid !== socket.id) others.push(u);
      }
      socket.emit('users:list', others);

      // Notify others about new user
      socket.broadcast.emit('user:joined', userData);

      console.log(`[→] ${userData.username} (${userId}) joined. Online: ${onlineUsers.size}`);
    });

    // ─── MOVEMENT ────────────────────────────────────────────────────────
    socket.on('user:move', ({ x, y }) => {
      const user = onlineUsers.get(socket.id);
      if (!user) return;

      user.x = x;
      user.y = y;

      // Broadcast to all other users
      socket.broadcast.emit('user:moved', {
        socketId: socket.id,
        userId: user.userId,
        x,
        y,
      });
    });

    // ─── PROXIMITY CHAT ──────────────────────────────────────────────────
    socket.on('proximity:connect', ({ targetSocketId }) => {
      const user = onlineUsers.get(socket.id);
      const target = onlineUsers.get(targetSocketId);
      if (!user || !target) return;

      // Create a deterministic room ID from both socket IDs
      const roomId = [socket.id, targetSocketId].sort().join('-');

      if (!user.connections.includes(targetSocketId)) {
        user.connections.push(targetSocketId);
        socket.join(roomId);
      }

      if (!target.connections.includes(socket.id)) {
        target.connections.push(socket.id);
        io.sockets.sockets.get(targetSocketId)?.join(roomId);
      }

      // Notify both users about the connection
      io.to(roomId).emit('chat:connected', {
        roomId,
        users: [
          { socketId: socket.id, userId: user.userId, username: user.username, color: user.color },
          { socketId: targetSocketId, userId: target.userId, username: target.username, color: target.color },
        ],
      });

      console.log(`[↔] Proximity connect: ${user.username} ↔ ${target.username}`);
    });

    socket.on('proximity:disconnect', ({ targetSocketId }) => {
      const user = onlineUsers.get(socket.id);
      if (!user) return;

      const roomId = [socket.id, targetSocketId].sort().join('-');

      user.connections = user.connections.filter(id => id !== targetSocketId);

      const target = onlineUsers.get(targetSocketId);
      if (target) {
        target.connections = target.connections.filter(id => id !== socket.id);
      }

      io.to(roomId).emit('chat:disconnected', { roomId });

      socket.leave(roomId);
      io.sockets.sockets.get(targetSocketId)?.leave(roomId);

      console.log(`[✕] Proximity disconnect: ${user.username} ↔ ${target?.username}`);
    });

    // ─── CHAT MESSAGE ────────────────────────────────────────────────────
    socket.on('chat:message', ({ roomId, message }) => {
      const user = onlineUsers.get(socket.id);
      if (!user) return;

      const msg = {
        id: Date.now() + Math.random().toString(36).substr(2),
        roomId,
        senderId: socket.id,
        userId: user.userId,
        username: user.username,
        color: user.color,
        message,
        timestamp: new Date().toISOString(),
      };

      io.to(roomId).emit('chat:message', msg);
    });

    socket.on('chat:react', ({ emoji }) => {
      socket.broadcast.emit('user:react', { socketId: socket.id, emoji });
    });

    // ─── DISCONNECT ──────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      const user = onlineUsers.get(socket.id);
      if (user) {
        console.log(`[-] ${user.username} disconnected`);

        // Notify their connected partners
        for (const targetSocketId of user.connections) {
          const roomId = [socket.id, targetSocketId].sort().join('-');
          io.to(roomId).emit('chat:disconnected', { roomId });
          const target = onlineUsers.get(targetSocketId);
          if (target) {
            target.connections = target.connections.filter(id => id !== socket.id);
          }
        }

        onlineUsers.delete(socket.id);
        io.emit('user:left', { socketId: socket.id, userId: user.userId });
      }
    });
  });
}

module.exports = { setupSocketHandlers };
