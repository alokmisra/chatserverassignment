const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// SQLite setup
const db = new sqlite3.Database('./db/messages.db');

db.run(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    message TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

io.on('connection', socket => {
  console.log('A user connected');

  // Send past messages
  db.all("SELECT username, message, timestamp FROM messages", (err, rows) => {
    socket.emit('chat history', rows);
  });

  // Receive and broadcast new message
  socket.on('chat message', ({ username, message }) => {
    db.run("INSERT INTO messages (username, message) VALUES (?, ?)", [username, message]);
    io.emit('chat message', { username, message, timestamp: new Date().toISOString() });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

server.listen(3000, () => console.log('Server running on http://localhost:3000'));
