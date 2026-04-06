# 🌌 Virtual Cosmos

A **2D real-time multiplayer virtual office** with proximity-based chat.  
Move around, see other users, and **auto-connect to chat** when you get close!

---

## 🚀 Quick Start

### 1. Start the Backend
```bash
cd backend
npm install
npm run dev      # requires nodemon, or: node server.js
```
Backend runs at: **http://localhost:3001**

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at: **http://localhost:5173**

> Open multiple browser tabs/windows to simulate multiple users!

---

## 🎮 Controls

| Key | Action |
|-----|--------|
| `W` / `↑` | Move Up |
| `S` / `↓` | Move Down |
| `A` / `←` | Move Left |
| `D` / `→` | Move Right |

---

## ⚡ Core Logic

```js
// Proximity Detection (runs every animation frame)
const dx = user.x - self.x;
const dy = user.y - self.y;
const distance = Math.sqrt(dx * dx + dy * dy);

if (distance < 120) {
  connectChat();   // auto open chat
} else {
  disconnectChat(); // auto close chat
}
```

---

## 🏗️ Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React + Vite, PixiJS, Tailwind CSS, Socket.IO Client |
| Backend | Node.js, Express, Socket.IO |
| Database | MongoDB (optional – app works without it) |

---

## 📡 Socket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `user:join` | client→server | User enters |
| `user:move` | client→server | Position update |
| `user:moved` | server→client | Broadcast position |
| `proximity:connect` | client→server | Trigger chat join |
| `proximity:disconnect` | client→server | Trigger chat leave |
| `chat:connected` | server→client | Chat room opened |
| `chat:disconnected` | server→client | Chat room closed |
| `chat:message` | bidirectional | Chat message |

---

## 🗂️ Project Structure

```
Virtual Cosmos/
├── backend/
│   ├── server.js            Express + Socket.IO server
│   ├── socketHandlers.js    All socket event handlers
│   ├── models/User.js       MongoDB user schema
│   └── .env                 PORT, MONGO_URI, CLIENT_URL
│
└── frontend/
    └── src/
        ├── App.jsx           Main app — orchestrates everything
        ├── socket/socket.js  Socket.IO singleton
        ├── canvas/           PixiJS world rendering
        ├── hooks/
        │   ├── useMovement.js    WASD movement RAF loop
        │   └── useProximity.js   Distance formula (CORE)
        └── components/
            ├── LoginScreen.jsx
            ├── CosmosCanvas.jsx
            ├── ChatPanel.jsx
            └── HUD.jsx
```

---

## 🍃 MongoDB (Optional)

The app runs fine **without MongoDB** (in-memory only).  
To enable persistence, install MongoDB and set in `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/virtual-cosmos
```
