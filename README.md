# 🎮 DSA Educational Games

An interactive web-based platform for learning Data Structures and Algorithms through games.

## 🌟 Features

- **6 Interactive Games** teaching different DSA concepts
- **User Authentication** with file-based storage
- **Professional UI** with smooth animations
- **Real-time Gameplay** with score tracking
- **C Backend Integration** for DSA implementations

## 🎮 Games

1. **Tower Defense** - Stack (LIFO) + Queue (FIFO)
2. **Maze Runner** - BFS/DFS Pathfinding
3. **Memory Master** - Stack for Undo/Redo
4. **Sorting Race** - Sorting Algorithms Visualization
5. **Path Finder** - Dijkstra's Algorithm
6. **Stack Attack** - Stack Operations

## 🛠️ Tech Stack

- **Frontend**: React, HTML5 Canvas, CSS3
- **Backend**: Node.js, Express
- **DSA Logic**: C Programming
- **Animations**: GSAP
- **Storage**: JSON file-based

## 📋 Prerequisites

- Node.js (v14 or higher)
- GCC compiler (for C programs)
- Modern web browser

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Compile C Programs (Optional)

```bash
gcc c_backend/bracket_checker.c -o c_backend/bracket_checker.exe
gcc c_backend/queue.c -o c_backend/queue.exe
```

### 3. Start Server

```bash
node server.js
```

### 4. Open Browser

Navigate to: `http://localhost:3000`

## 📁 Project Structure

```
game.Pbl/
├── public/              # Frontend files
│   ├── index.html       # Main page
│   ├── app-professional.js
│   ├── all-games-working.js
│   ├── games-4-5-6.js
│   └── sounds/          # Audio files
├── c_backend/           # C programs for DSA
├── data/                # User data storage
├── server.js            # Node.js server
└── package.json         # Dependencies
```

## 🎯 How It Works

1. **Frontend** (React) handles UI and user interactions
2. **Backend** (Node.js) manages API requests and authentication
3. **C Programs** implement core DSA logic
4. **File Storage** saves user data in JSON format

## 🔐 Authentication

User authentication uses file-based storage:
- Users stored in `data/users.json`
- Authentication logic in `USER_AUTHENTICATION_FILE.js`
- Simple read/write operations

## 🎨 UI Features

- Smooth GSAP animations
- Interactive particle system
- Glassmorphism design
- Sound effects
- Responsive layout

## 📚 Learning Objectives

Students learn:
- Stack (LIFO) operations
- Queue (FIFO) operations
- Graph traversal (BFS/DFS)
- Sorting algorithms
- Shortest path algorithms
- File handling

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Add new games
- Improve existing features
- Fix bugs
- Enhance documentation

## 📄 License

This project is for educational purposes.

## 👨‍💻 Author

Created as a PBL (Project-Based Learning) project to make DSA learning interactive and fun.

## 🙏 Acknowledgments

- GSAP for animations
- React for UI framework
- Express for backend
- All open-source contributors
