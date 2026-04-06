const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  socketId: { type: String },
  username: { type: String, default: 'Cosmonaut' },
  x: { type: Number, default: 400 },
  y: { type: Number, default: 300 },
  color: { type: String, default: '#818cf8' },
  room: { type: String, default: 'main' },
  connections: [{ type: String }],
  lastSeen: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
