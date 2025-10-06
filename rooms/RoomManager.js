const { v4: uuidv4 } = require('uuid');

class UcanRoomManager {
    constructor() {
        this.rooms = new Map();
        this.roomHistory = new Map();
    }
    
    createRoom(name, language = 'html') {
        const roomId = `ucan-${uuidv4().split('-')[0]}`;
        
        const room = {
            id: roomId,
            name: name || `Ucan-Room-${roomId}`,
            language: language,
            created: new Date(),
            users: new Map(),
            files: this.getDefaultFiles(language),
            lastActivity: Date.now()
        };
        
        this.rooms.set(roomId, room);
        console.log(`🎯 Created new room: ${roomId}`);
        
        return room;
    }
    
    getDefaultFiles(language) {
        const templates = {
            html: {
                'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DevCanvas by ucan-imt</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <h1>🚀 Welcome to DevCanvas!</h1>
        <p>Created by ucan-imt - Start coding collaboratively</p>
        <div id="app"></div>
    </div>
    <script src="script.js"></script>
</body>
</html>`,
                'style.css': `/* Styles by ucan-imt DevCanvas */
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    margin: 0;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    min-height: 100vh;
}

.container {
    max-width: 800px;
    margin: 0 auto;
    text-align: center;
}

h1 {
    font-size: 2.5em;
    margin-bottom: 20px;
    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

p {
    font-size: 1.2em;
    opacity: 0.9;
}`,
                'script.js': `// JavaScript by ucan-imt DevCanvas
console.log('🚀 DevCanvas loaded successfully!');

// Example interactive feature
document.addEventListener('DOMContentLoaded', function() {
    const app = document.getElementById('app');
    
    const button = document.createElement('button');
    button.textContent = 'Click me!';
    button.style.cssText = \`
        padding: 15px 30px;
        font-size: 18px;
        background: #FF6B6B;
        color: white;
        border: none;
        border-radius: 25px;
        cursor: pointer;
        margin: 20px;
    \`;
    
    button.onclick = function() {
        alert('🎉 Great job! DevCanvas is working!');
    };
    
    app.appendChild(button);
});`
            },
            python: {
                'main.py': `# Python in DevCanvas by ucan-imt
print("🚀 Welcome to Python in DevCanvas!")

def fibonacci(n):
    """Calculate Fibonacci sequence"""
    a, b = 0, 1
    for _ in range(n):
        yield a
        a, b = b, a + b

# Example usage
if __name__ == "__main__":
    n = 10
    print(f"First {n} Fibonacci numbers:")
    for num in fibonacci(n):
        print(num)`
            }
        };
        
        return templates[language] || templates.html;
    }
    
    getRoom(roomId) {
        return this.rooms.get(roomId);
    }
    
    addUserToRoom(roomId, user) {
        const room = this.rooms.get(roomId);
        if (room) {
            room.users.set(user.id, user);
            room.lastActivity = Date.now();
            return true;
        }
        return false;
    }
    
    removeUserFromAllRooms(userId) {
        for (const [roomId, room] of this.rooms) {
            if (room.users.has(userId)) {
                room.users.delete(userId);
                // Broadcast user left
                // (implementation would use socket.io)
            }
        }
    }
    
    updateRoomCode(roomId, changes) {
        const room = this.rooms.get(roomId);
        if (room && changes.filePath && changes.content !== undefined) {
            room.files[changes.filePath] = changes.content;
            room.lastActivity = Date.now();
            return true;
        }
        return false;
    }
    
    getRoomUsers(roomId) {
        const room = this.rooms.get(roomId);
        return room ? Array.from(room.users.values()) : [];
    }
    
    cleanupInactiveRooms(maxAge = 24 * 60 * 60 * 1000) { // 24 hours
        const now = Date.now();
        for (const [roomId, room] of this.rooms) {
            if (now - room.lastActivity > maxAge) {
                this.rooms.delete(roomId);
                console.log(`🧹 Cleaned up inactive room: ${roomId}`);
            }
        }
    }
}

module.exports = UcanRoomManager;
