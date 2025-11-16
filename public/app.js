const { useState, useEffect } = React;

// Main App Component
function App() {
    const [currentScreen, setCurrentScreen] = useState('login');
    const [user, setUser] = useState(null);
    const [currentGame, setCurrentGame] = useState(null);

    const handleLogin = (username) => {
        setUser(username);
        setCurrentScreen('menu');
    };

    const handleLogout = () => {
        setUser(null);
        setCurrentScreen('login');
    };

    const handleGameSelect = (gameId) => {
        setCurrentGame(gameId);
        setCurrentScreen('game');
    };

    const handleBackToMenu = () => {
        setCurrentGame(null);
        setCurrentScreen('menu');
    };

    return (
        <div className="fade-in">
            {currentScreen === 'login' && <LoginScreen onLogin={handleLogin} />}
            {currentScreen === 'menu' && <MenuScreen user={user} onLogout={handleLogout} onGameSelect={handleGameSelect} />}
            {currentScreen === 'game' && <GameScreen gameId={currentGame} onBack={handleBackToMenu} />}
        </div>
    );
}

// Login Screen Component
function LoginScreen({ onLogin }) {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (isRegister) {
            // Register logic
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            
            if (response.ok) {
                alert('Registration successful! Please login.');
                setIsRegister(false);
            }
        } else {
            // Login logic
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            
            if (response.ok) {
                onLogin(username);
            } else {
                alert('Invalid credentials');
            }
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-box">
                <h1>{isRegister ? '📝 Register' : '🎮 Login'}</h1>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter username"
                            required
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
                        />
                    </div>
                    <button type="submit" className="btn btn-primary">
                        {isRegister ? 'Register' : 'Login'}
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setIsRegister(!isRegister)}
                    >
                        {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
                    </button>
                </form>
            </div>
        </div>
    );
}

// Menu Screen Component
function MenuScreen({ user, onLogout, onGameSelect }) {
    const games = [
        { id: 1, name: 'Stack Bracket Matching', icon: '🔗', description: 'Match brackets using Stack (LIFO)' },
        { id: 2, name: 'Bank Queue Management', icon: '🏦', description: 'Manage customer queue (FIFO)' },
        { id: 3, name: 'File Organizer', icon: '📁', description: 'Organize files with undo/redo' },
        { id: 4, name: 'Task Scheduler', icon: '📋', description: 'Schedule tasks by priority' },
        { id: 5, name: 'Text Editor', icon: '✏️', description: 'Edit text with undo/redo' },
        { id: 6, name: 'Customer Priority', icon: '👥', description: 'Handle VIP and regular customers' }
    ];

    return (
        <div className="menu-container">
            <div className="menu-header">
                <h1>🎮 DSA Educational Games</h1>
                <p>Welcome, {user}!</p>
                <button className="btn btn-secondary" onClick={onLogout} style={{maxWidth: '200px', margin: '20px auto'}}>
                    Logout
                </button>
            </div>
            <div className="games-grid">
                {games.map(game => (
                    <div key={game.id} className="game-card" onClick={() => onGameSelect(game.id)}>
                        <div className="game-icon">{game.icon}</div>
                        <h2>{game.name}</h2>
                        <p>{game.description}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Game Screen Component
function GameScreen({ gameId, onBack }) {
    const [score, setScore] = useState(0);
    const [gameData, setGameData] = useState(null);

    useEffect(() => {
        // Fetch game data from C backend
        fetch(`/api/game/${gameId}/start`)
            .then(res => res.json())
            .then(data => setGameData(data));
    }, [gameId]);

    const games = {
        1: <BracketMatchingGame score={score} setScore={setScore} />,
        2: <BankQueueGame score={score} setScore={setScore} />,
        3: <FileOrganizerGame score={score} setScore={setScore} />,
        4: <TaskSchedulerGame score={score} setScore={setScore} />,
        5: <TextEditorGame score={score} setScore={setScore} />,
        6: <CustomerPriorityGame score={score} setScore={setScore} />
    };

    return (
        <div className="game-container">
            <div className="game-header">
                <button className="btn btn-secondary" onClick={onBack}>← Back to Menu</button>
                <div className="game-info">
                    <div className="score-display">Score: {score}</div>
                </div>
            </div>
            <div className="game-area">
                {games[gameId]}
            </div>
        </div>
    );
}

// Game 1: Bracket Matching
function BracketMatchingGame({ score, setScore }) {
    const [sequence, setSequence] = useState('');
    const [feedback, setFeedback] = useState('');

    useEffect(() => {
        generateSequence();
    }, []);

    const generateSequence = async () => {
        const response = await fetch('/api/game/1/generate');
        const data = await response.json();
        setSequence(data.sequence);
    };

    const checkAnswer = async (isValid) => {
        const response = await fetch('/api/game/1/check', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sequence, answer: isValid })
        });
        
        const result = await response.json();
        if (result.correct) {
            setScore(score + 10);
            setFeedback('✅ Correct!');
        } else {
            setFeedback('❌ Wrong!');
        }
        
        setTimeout(() => {
            generateSequence();
            setFeedback('');
        }, 1500);
    };

    return (
        <div>
            <h2>🔗 Stack Bracket Matching</h2>
            <p>Is this sequence valid?</p>
            <div style={{fontSize: '2em', margin: '30px 0', textAlign: 'center'}}>
                {sequence}
            </div>
            {feedback && <div style={{fontSize: '1.5em', textAlign: 'center', margin: '20px 0'}}>{feedback}</div>}
            <div className="game-controls">
                <button className="btn btn-primary" onClick={() => checkAnswer(true)}>✓ VALID</button>
                <button className="btn btn-primary" onClick={() => checkAnswer(false)}>✗ INVALID</button>
            </div>
        </div>
    );
}

// Game 2: Bank Queue
function BankQueueGame({ score, setScore }) {
    const [queue, setQueue] = useState([]);
    const [served, setServed] = useState(0);

    useEffect(() => {
        fetch('/api/game/2/start')
            .then(res => res.json())
            .then(data => setQueue(data.queue));
    }, []);

    const serveCustomer = async () => {
        const response = await fetch('/api/game/2/serve', { method: 'POST' });
        const data = await response.json();
        
        setQueue(data.queue);
        setServed(served + 1);
        setScore(score + 5);
    };

    return (
        <div>
            <h2>🏦 Bank Queue Management</h2>
            <p>Customers in queue: {queue.length}</p>
            <p>Customers served: {served}</p>
            <div style={{margin: '20px 0'}}>
                {queue.slice(0, 5).map((customer, i) => (
                    <div key={i} style={{padding: '10px', background: 'rgba(255,255,255,0.1)', margin: '5px 0', borderRadius: '8px'}}>
                        Customer #{customer}
                    </div>
                ))}
            </div>
            <div className="game-controls">
                <button className="btn btn-primary" onClick={serveCustomer} disabled={queue.length === 0}>
                    Serve Next Customer
                </button>
            </div>
        </div>
    );
}

// Placeholder components for other games
function FileOrganizerGame({ score, setScore }) {
    return <div><h2>📁 File Organizer</h2><p>Coming soon...</p></div>;
}

function TaskSchedulerGame({ score, setScore }) {
    return <div><h2>📋 Task Scheduler</h2><p>Coming soon...</p></div>;
}

function TextEditorGame({ score, setScore }) {
    return <div><h2>✏️ Text Editor</h2><p>Coming soon...</p></div>;
}

function CustomerPriorityGame({ score, setScore }) {
    return <div><h2>👥 Customer Priority</h2><p>Coming soon...</p></div>;
}

// Render App
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
