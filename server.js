const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Ensure data directory exists
if (!fs.existsSync('data')) {
    fs.mkdirSync('data');
}

// Initialize users file
if (!fs.existsSync('data/users.json')) {
    fs.writeFileSync('data/users.json', JSON.stringify([]));
}

// Helper function to call C programs
function callCProgram(programName, input) {
    return new Promise((resolve, reject) => {
        const cProgram = path.join(__dirname, 'c_backend', programName);
        exec(`${cProgram} "${input}"`, (error, stdout, stderr) => {
            if (error) {
                reject(error);
                return;
            }
            resolve(stdout.trim());
        });
    });
}

// Auth Routes - SIMPLE VERSION
app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    
    const users = JSON.parse(fs.readFileSync('data/users.json'));
    
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ error: 'User already exists' });
    }
    
    users.push({ username, password });
    fs.writeFileSync('data/users.json', JSON.stringify(users, null, 2));
    
    res.json({ success: true });
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    const users = JSON.parse(fs.readFileSync('data/users.json'));
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        res.json({ success: true, username });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

// Game 1: Bracket Matching (uses C Stack implementation)
app.get('/api/game/1/generate', async (req, res) => {
    try {
        // Call C program to generate bracket sequence
        const sequence = await callCProgram('bracket_generator', '');
        res.json({ sequence });
    } catch (error) {
        // Fallback if C program not available
        const brackets = ['()', '[]', '{}'];
        const length = Math.floor(Math.random() * 3) + 2;
        let sequence = '';
        for (let i = 0; i < length; i++) {
            sequence += brackets[Math.floor(Math.random() * brackets.length)];
        }
        res.json({ sequence });
    }
});

app.post('/api/game/1/check', async (req, res) => {
    const { sequence, answer } = req.body;
    
    try {
        // Call C program to check if sequence is valid
        const result = await callCProgram('bracket_checker', sequence);
        const isValid = result === 'valid';
        const correct = (isValid && answer) || (!isValid && !answer);
        
        res.json({ correct, isValid });
    } catch (error) {
        // Fallback validation
        const stack = [];
        const pairs = { '(': ')', '[': ']', '{': '}' };
        let isValid = true;
        
        for (let char of sequence) {
            if (char in pairs) {
                stack.push(char);
            } else {
                const last = stack.pop();
                if (!last || pairs[last] !== char) {
                    isValid = false;
                    break;
                }
            }
        }
        
        if (stack.length > 0) isValid = false;
        const correct = (isValid && answer) || (!isValid && !answer);
        
        res.json({ correct, isValid });
    }
});

// Game 2: Bank Queue (uses C Queue implementation)
app.get('/api/game/2/start', async (req, res) => {
    try {
        const result = await callCProgram('queue_init', '10');
        const queue = JSON.parse(result);
        res.json({ queue });
    } catch (error) {
        // Fallback
        const queue = Array.from({ length: 10 }, (_, i) => i + 1);
        res.json({ queue });
    }
});

app.post('/api/game/2/serve', async (req, res) => {
    try {
        const result = await callCProgram('queue_dequeue', '');
        const queue = JSON.parse(result);
        res.json({ queue });
    } catch (error) {
        // Fallback - just remove first element
        res.json({ queue: [] });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║           DSA EDUCATIONAL GAMES - WEB SERVER                 ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝

✅ Server running on: http://localhost:${PORT}

📂 Project Structure:
   - Frontend: HTML/CSS/JavaScript/React
   - Backend: Node.js + Express
   - DSA Logic: C programs (Stack, Queue, File handling)

🎮 Open your browser and go to:
   http://localhost:${PORT}

Press Ctrl+C to stop the server
    `);
});
