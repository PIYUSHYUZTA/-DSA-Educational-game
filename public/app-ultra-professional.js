// ULTRA PROFESSIONAL DSA GAMES SUITE WITH GSAP
const { useState, useEffect, useRef } = React;

// Main App Component with GSAP Animations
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

        // GSAP page load animation
        if (window.gsapAnimations) {
            gsap.from('.app-container', {
                opacity: 0,
                duration: 1,
                ease: "power2.out"
            });
        }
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
            
            // GSAP page transition
            if (window.gsapAnimations) {
                window.gsapAnimations.pageTransition(() => {
                    setCurrentScreen('menu');
                });
            } else {
                setCurrentScreen('menu');
            }
            
            window.soundManager.play('powerup');
        } else {
            window.soundManager.play('wrong');
            if (window.gsapAnimations) {
                window.gsapAnimations.shake(document.querySelector('.auth-box'));
            }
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
            if (window.gsapAnimations) {
                window.gsapAnimations.pulse(document.querySelector('.auth-box'));
            }
            alert('Registration successful! Please login.');
        } else {
            window.soundManager.play('wrong');
            alert('Username already exists');
        }
    };

    const handleLogout = () => {
        setUser(null);
        if (window.gsapAnimations) {
            window.gsapAnimations.pageTransition(() => {
                setCurrentScreen('login');
            });
        } else {
            setCurrentScreen('login');
        }
        window.soundManager.play('click');
    };

    const handleGameSelect = (gameId) => {
        setCurrentGame(gameId);
        if (window.gsapAnimations) {
            window.gsapAnimations.pageTransition(() => {
                setCurrentScreen('game');
            });
        } else {
            setCurrentScreen('game');
        }
        window.soundManager.play('powerup');
    };

    const handleBackToMenu = () => {
        setCurrentGame(null);
        if (window.gsapAnimations) {
            window.gsapAnimations.pageTransition(() => {
                setCurrentScreen('menu');
            });
        } else {
            setCurrentScreen('menu');
        }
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

// Login Screen with GSAP Animations
function LoginScreen({ onLogin, onRegister }) {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const authBoxRef = useRef(null);

    useEffect(() => {
        // GSAP entrance animation
        if (window.gsapAnimations && authBoxRef.current) {
            gsap.from(authBoxRef.current, {
                scale: 0.8,
                opacity: 0,
                y: 50,
                duration: 0.8,
                ease: "back.out(1.7)"
            });
        }
    }, []);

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
            <div className="auth-box" ref={authBoxRef}>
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
                            onFocus={(e) => {
                                if (window.gsapAnimations) {
                                    gsap.to(e.target, {
                                        scale: 1.05,
                                        duration: 0.3,
                                        ease: "power2.out"
                                    });
                                }
                            }}
                            onBlur={(e) => {
                                if (window.gsapAnimations) {
                                    gsap.to(e.target, {
                                        scale: 1,
                                        duration: 0.3,
                                        ease: "power2.out"
                                    });
                                }
                            }}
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
                            onFocus={(e) => {
                                if (window.gsapAnimations) {
                                    gsap.to(e.target, {
                                        scale: 1.05,
                                        duration: 0.3,
                                        ease: "power2.out"
                                    });
                                }
                            }}
                            onBlur={(e) => {
                                if (window.gsapAnimations) {
                                    gsap.to(e.target, {
                                        scale: 1,
                                        duration: 0.3,
                                        ease: "power2.out"
                                    });
                                }
                            }}
                        />
                    </div>
                    <button 
                        type="submit" 
                        className="btn btn-primary"
                        onMouseEnter={(e) => {
                            if (window.gsapAnimations) {
                                gsap.to(e.target, {
                                    scale: 1.1,
                                    y: -5,
                                    duration: 0.3,
                                    ease: "power2.out"
                                });
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (window.gsapAnimations) {
                                gsap.to(e.target, {
                                    scale: 1,
                                    y: 0,
                                    duration: 0.3,
                                    ease: "power2.out"
                                });
                            }
                        }}
                        onClick={(e) => {
                            if (window.gsapAnimations) {
                                window.gsapAnimations.rippleEffect(e.target, e);
                            }
                        }}
                    >
                        {isRegister ? 'Create Account' : 'Enter Game'}
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                            setIsRegister(!isRegister);
                            window.soundManager.play('click');
                            if (window.gsapAnimations) {
                                window.gsapAnimations.pulse(authBoxRef.current);
                            }
                        }}
                    >
                        {isRegister ? 'Already have account? Login' : 'New player? Register'}
                    </button>
                </form>
            </div>
        </div>
    );
}

// Menu Screen with Advanced GSAP Animations
function MenuScreen({ user, stats, onLogout, onGameSelect }) {
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [viewMode, setViewMode] = useState('grid');
    const menuRef = useRef(null);
    const cardsRef = useRef([]);
    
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

    useEffect(() => {
        // GSAP stagger animation for cards
        if (window.gsapAnimations && cardsRef.current.length > 0) {
            gsap.from(cardsRef.current, {
                scale: 0.8,
                opacity: 0,
                y: 50,
                rotation: -10,
                duration: 0.6,
                stagger: 0.1,
                ease: "back.out(1.7)"
            });

            // Animate stats
            gsap.from('.stat-item', {
                x: -50,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: "power3.out"
            });

            // Animate counter numbers
            document.querySelectorAll('.stat-value').forEach(el => {
                const target = parseInt(el.textContent) || 0;
                window.gsapAnimations.animateCounter(el, target, 1.5);
            });
        }
    }, []);

    const handleCardClick = (gameId, e) => {
        // Burst effect at click position
        if (window.advancedParticles) {
            window.advancedParticles.burst(e.clientX, e.clientY, 30);
        }
        onGameSelect(gameId);
    };

    return (
        <div className="menu-container" ref={menuRef}>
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
                    onMouseEnter={(e) => {
                        if (window.gsapAnimations) {
                            gsap.to(e.target, {
                                rotation: 180,
                                scale: 1.2,
                                duration: 0.5,
                                ease: "back.out(1.7)"
                            });
                        }
                        e.target.style.background = 'rgba(0, 242, 255, 0.2)';
                    }}
                    onMouseLeave={(e) => {
                        if (window.gsapAnimations) {
                            gsap.to(e.target, {
                                rotation: 0,
                                scale: 1,
                                duration: 0.5,
                                ease: "back.out(1.7)"
                            });
                        }
                        e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                    }}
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
            
            {viewMode === 'carousel' && window.GamesCarousel3D && (
                <window.GamesCarousel3D games={games} onGameSelect={onGameSelect} />
            )}
            
            {viewMode === 'grid' && (
            <div className="games-grid">
                {games.map((game, index) => (
                    <div 
                        key={game.id} 
                        ref={el => cardsRef.current[index] = el}
                        className="game-card" 
                        onClick={(e) => handleCardClick(game.id, e)}
                        onMouseEnter={(e) => {
                            window.soundManager.play('move');
                            if (window.gsapAnimations) {
                                gsap.to(e.currentTarget, {
                                    y: -15,
                                    scale: 1.05,
                                    rotation: 2,
                                    duration: 0.4,
                                    ease: "power2.out"
                                });
                                
                                // Glow effect
                                gsap.to(e.currentTarget, {
                                    boxShadow: '0 20px 60px rgba(0, 242, 255, 0.6)',
                                    duration: 0.3
                                });
                            }
                            
                            // Trail effect
                            if (window.advancedParticles) {
                                const rect = e.currentTarget.getBoundingClientRect();
                                window.advancedParticles.trail(rect.left + rect.width/2, rect.top + rect.height/2);
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (window.gsapAnimations) {
                                gsap.to(e.currentTarget, {
                                    y: 0,
                                    scale: 1,
                                    rotation: 0,
                                    duration: 0.4,
                                    ease: "power2.out"
                                });
                                
                                gsap.to(e.currentTarget, {
                                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
                                    duration: 0.3
                                });
                            }
                        }}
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
                <button 
                    className="btn btn-secondary" 
                    onClick={onBack} 
                    style={{maxWidth: '150px'}}
                    onMouseEnter={(e) => {
                        if (window.gsapAnimations) {
                            gsap.to(e.target, {
                                x: -10,
                                duration: 0.3,
                                ease: "power2.out"
                            });
                        }
                    }}
                    onMouseLeave={(e) => {
                        if (window.gsapAnimations) {
                            gsap.to(e.target, {
                                x: 0,
                                duration: 0.3,
                                ease: "power2.out"
                            });
                        }
                    }}
                >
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

// Render App
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
