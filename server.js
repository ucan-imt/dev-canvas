const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

const rooms = new Map();

io.on('connection', (socket) => {
    console.log(`👤 User ${socket.id} connected`);
    
    socket.on('ucan-join-room', (data) => {
        const { roomId, username } = data;
        socket.join(roomId);
        
        if (!rooms.has(roomId)) {
            rooms.set(roomId, {
                id: roomId,
                users: new Map(),
                files: {
                    'index.html': `<!DOCTYPE html>\n<html>\n<head>\n    <title>DevCanvas by ucan-imt</title>\n    <style>\n        body { font-family: Arial; padding: 20px; }\n        .welcome { background: #f0f0f0; padding: 20px; border-radius: 10px; }\n    </style>\n</head>\n<body>\n    <div class="welcome">\n        <h1>🎨 DevCanvas by ucan-imt</h1>\n        <p>Start coding collaboratively!</p>\n    </div>\n    <script>\n        console.log("Welcome to DevCanvas!");\n    </script>\n</body>\n</html>`,
                    'style.css': '/* Your CSS here */',
                    'script.js': '// Your JavaScript here'
                }
            });
        }
        
        const room = rooms.get(roomId);
        room.users.set(socket.id, { id: socket.id, username, color: getRandomColor() });
        
        socket.emit('ucan-room-state', room);
        socket.to(roomId).emit('ucan-user-joined', room.users.get(socket.id));
        
        console.log(`🎯 ${username} joined room ${roomId}`);
    });
    
    socket.on('ucan-code-change', (data) => {
        const { roomId, changes } = data;
        const room = rooms.get(roomId);
        if (room && changes.filePath) {
            room.files[changes.filePath] = changes.content;
            socket.to(roomId).emit('ucan-code-update', { changes, userId: socket.id });
        }
    });
    
    socket.on('disconnect', () => {
        console.log(`👋 User ${socket.id} disconnected`);
        rooms.forEach(room => room.users.delete(socket.id));
    });
});

function getRandomColor() {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
    return colors[Math.floor(Math.random() * colors.length)];
}

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', project: 'DevCanvas by ucan-imt' });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 DevCanvas running on http://localhost:${PORT}`);
    console.log(`✨ Created by ucan-imt`);
});
