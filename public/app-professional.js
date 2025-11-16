// PROFESSIONAL DSA GAMES SUITE
const { useState, useEffect, useRef } = React;

// Main App Component
function App() {
    const [currentScreen, setCurrentScreen] = useState('login');
    const [user, setUser] = useState(null);
    const [currentGame, setCurrentGame] = useState(null);
    const [userStats, setUserStats] = useState({
        totalScore: 0,
        gamesPlayed: 0,
        wins: 0,
        level: 1
    });

    useEffect(() => {
        // Start background music
        setTimeout(() => {
            window.soundManager.playMusic();
        }, 1000);
    }, []);

    const handleLogin = async (username, password) => {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        if (response.ok) {
            const data = await response.json();
            setUser(username);
            setUserStats(data.stats || userStats);
            setCurrentScreen('menu');
            window.soundManager.play('click');
        } else {
            window.soundManager.play('wrong');
            alert('Invalid credentials');
        }
    };

    const handleRegister = async (username, password) => {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        if (response.ok) {
            window.soundManager.play('click');
            alert('Registration successful! Please login.');
        } else {
            window.soundManager.play('wrong');
            alert('Username already exists');
        }
    };

    const handleLogout = () => {
        setUser(null);
        setCurrentScreen('login');
        window.soundManager.play('click');
    };

    const handleGameSelect = (gameId) => {
        setCurrentGame(gameId);
        setCurrentScreen('game');
        window.soundManager.play('click');
    };

    const handleBackToMenu = () => {
        setCurrentGame(null);
        setCurrentScreen('menu');
        window.soundManager.play('click');
    };

    const updateStats = (score, won) => {
        const newStats = {
            ...userStats,
            totalScore: userStats.totalScore + score,
            gamesPlayed: userStats.gamesPlayed + 1,
            wins: won ? userStats.wins + 1 : userStats.wins,
            level: Math.floor((userStats.totalScore + score) / 1000) + 1
        };
        setUserStats(newStats);
        
        // Save to server
        fetch('/api/stats/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: user, stats: newStats })
        });
    };

    return (
        <div className="app-container">
            {currentScreen === 'login' && (
                <LoginScreen onLogin={handleLogin} onRegister={handleRegister} />
            )}
            {currentScreen === 'menu' && (
                <MenuScreen 
                    user={user} 
                    stats={userStats}
                    onLogout={handleLogout} 
                    onGameSelect={handleGameSelect} 
                />
            )}
            {currentScreen === 'game' && (
                <GameScreen 
                    gameId={currentGame} 
                    onBack={handleBackToMenu}
                    onGameEnd={updateStats}
                    user={user}
                />
            )}
        </div>
    );
}

// Login Screen Component
function LoginScreen({ onLogin, onRegister }) {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isRegister) {
            onRegister(username, password);
        } else {
            onLogin(username, password);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-box">
                <h1>{isRegister ? '🎮 REGISTER' : '🎮 LOGIN'}</h1>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter username"
                            required
                            autoComplete="username"
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter password"
                            required
                            autoComplete="current-password"
                        />
                    </div>
                    <button type="submit" className="btn btn-primary">
                        {isRegister ? 'Create Account' : 'Enter Game'}
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                            setIsRegister(!isRegister);
                            window.soundManager.play('click');
                        }}
                    >
                        {isRegister ? 'Already have account? Login' : 'New player? Register'}
                    </button>
                </form>
            </div>
        </div>
    );
}

// Menu Screen Component
function MenuScreen({ user, stats, onLogout, onGameSelect }) {
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [viewMode, setViewMode] = useState('grid'); // 'carousel' or 'grid' - DEFAULT TO GRID
    
    const games = [
        { 
            id: 1, 
            name: 'Tower Defense', 
            icon: '🏰', 
            description: 'Strategic tower placement using Stack & Queue. Defend against AI waves!',
            badge: 'STRATEGY',
            difficulty: 'HARD'
        },
        { 
            id: 2, 
            name: 'Maze Runner', 
            icon: '👻', 
            description: 'Navigate mazes with BFS/DFS pathfinding. Race against AI!',
            badge: 'ACTION',
            difficulty: 'MEDIUM'
        },
        { 
            id: 3, 
            name: 'Memory Master', 
            icon: '🎴', 
            description: 'Match cards faster than AI. Uses Stack for move history.',
            badge: 'PUZZLE',
            difficulty: 'EASY'
        },
        { 
            id: 4, 
            name: 'Sorting Race', 
            icon: '📊', 
            description: 'Sort numbers visually. Compete with AI using different algorithms!',
            badge: 'STRATEGY',
            difficulty: 'MEDIUM'
        },
        { 
            id: 5, 
            name: 'Path Finder', 
            icon: '🎯', 
            description: 'Find shortest path using Dijkstra. Beat AI\'s pathfinding!',
            badge: 'PUZZLE',
            difficulty: 'HARD'
        },
        { 
            id: 6, 
            name: 'Stack Attack', 
            icon: '🎮', 
            description: 'Tetris-style game using Stack operations. Compete with AI!',
            badge: 'ACTION',
            difficulty: 'MEDIUM'
        }
    ];

    return (
        <div className="menu-container">
            {window.SettingsPanel && <window.SettingsPanel isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />}
            
            <div className="menu-header">
                <h1>DSA GAMES</h1>
                <p>Professional Gaming Suite</p>
                <button 
                    onClick={() => {
                        setSettingsOpen(true);
                        window.soundManager.play('click');
                    }}
                    style={{
                        position: 'absolute',
                        top: '20px',
                        right: '20px',
                        background: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: '50%',
                        width: '50px',
                        height: '50px',
                        fontSize: '24px',
                        cursor: 'pointer',
                        transition: 'all 0.3s'
                    }}
                    onMouseEnter={(e) => e.target.style.background = 'rgba(0, 242, 255, 0.2)'}
                    onMouseLeave={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.1)'}
                >
                    ⚙️
                </button>
            </div>
            
            <div className="user-info">
                <div className="user-stats">
                    <div className="stat-item">
                        <div className="stat-value">{stats.totalScore}</div>
                        <div className="stat-label">Total Score</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-value">{stats.gamesPlayed}</div>
                        <div className="stat-label">Games Played</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-value">{stats.wins}</div>
                        <div className="stat-label">Wins</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-value">Level {stats.level}</div>
                        <div className="stat-label">Player Level</div>
                    </div>
                </div>
                <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                    <button 
                        className="btn btn-secondary" 
                        onClick={() => {
                            setViewMode(viewMode === 'carousel' ? 'grid' : 'carousel');
                            window.soundManager.play('click');
                        }}
                        style={{maxWidth: '150px'}}
                    >
                        {viewMode === 'carousel' ? '📊 Grid View' : '🎡 3D View'}
                    </button>
                    <button className="btn btn-secondary" onClick={onLogout} style={{maxWidth: '150px'}}>
                        Logout
                    </button>
                </div>
            </div>
            
            {/* 3D Carousel View */}
            {viewMode === 'carousel' && window.GamesCarousel3D && (
                <window.GamesCarousel3D games={games} onGameSelect={onGameSelect} />
            )}
            
            {/* Grid View */}
            {viewMode === 'grid' && (
            <div className="games-grid">
                {games.map(game => (
                    <div 
                        key={game.id} 
                        className="game-card" 
                        onClick={() => {
                            onGameSelect(game.id);
                            window.soundManager.play('powerup');
                        }}
                        onMouseEnter={() => window.soundManager.play('move')}
                    >
                        <span className={`game-badge badge-${game.badge.toLowerCase()}`}>
                            {game.badge}
                        </span>
                        <div className="game-icon">{game.icon}</div>
                        <h2>{game.name}</h2>
                        <p>{game.description}</p>
                        <div className="difficulty-indicator">
                            <span style={{color: 'rgba(255,255,255,0.7)', fontSize: '0.9em', marginRight: '10px'}}>
                                {game.difficulty}
                            </span>
                            {[...Array(game.difficulty === 'EASY' ? 1 : game.difficulty === 'MEDIUM' ? 2 : 3)].map((_, i) => (
                                <div key={i} className="difficulty-dot"></div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            )}
            
            {/* Sound Indicator */}
            {window.SoundIndicator && <window.SoundIndicator />}
        </div>
    );
}

// Game Screen Component
function GameScreen({ gameId, onBack, onGameEnd, user }) {
    const games = {
        1: window.TowerDefenseGame,
        2: window.MazeRunnerGame,
        3: window.MemoryMasterGame,
        4: window.SortingRaceGame,
        5: window.PathFinderGame,
        6: window.StackAttackGame
    };
    
    const GameComponent = games[gameId];
    
    return (
        <div className="game-container">
            <div className="game-header">
                <button className="btn btn-secondary" onClick={onBack} style={{maxWidth: '150px'}}>
                    ← Back
                </button>
                <div className="game-info">
                    <div className="score-display">Player: {user}</div>
                </div>
            </div>
            <div className="game-area">
                {GameComponent && <GameComponent onGameEnd={onGameEnd} />}
            </div>
        </div>
    );
}

// Games are loaded from separate files (game1-tower-defense.js, etc.)
// They are available as window.TowerDefenseGame, window.MazeRunnerGame, etc.

// Render App
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
