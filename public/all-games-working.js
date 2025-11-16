// ALL GAMES - COMPLETE AND EXCITING! 🎮🔥
const { useState, useRef, useEffect } = React;

// ============================================
// GAME 1: TOWER DEFENSE - COMPLETE VERSION
// ============================================
window.TowerDefenseGame = function({ onGameEnd }) {
    const canvasRef = useRef(null);
    const [gameState, setGameState] = useState('menu'); // menu, playing, won, lost
    const [score, setScore] = useState(0);
    const [money, setMoney] = useState(200);
    const [lives, setLives] = useState(10);
    const [wave, setWave] = useState(1);
    const [selectedTower, setSelectedTower] = useState('basic');
    
    const gameRef = useRef({
        towers: [],
        enemies: [],
        projectiles: [],
        path: [
            {x:0,y:300}, {x:200,y:300}, {x:200,y:100}, 
            {x:400,y:100}, {x:400,y:400}, {x:600,y:400}, 
            {x:600,y:200}, {x:800,y:200}
        ],
        waveSpawned: false,
        animationId: null
    });
    
    const towerTypes = {
        basic: { cost: 50, damage: 15, range: 120, fireRate: 25, color: '#00f2ff', name: 'Basic Tower' },
        sniper: { cost: 100, damage: 60, range: 250, fireRate: 50, color: '#ff00ff', name: 'Sniper Tower' },
        rapid: { cost: 75, damage: 8, range: 100, fireRate: 8, color: '#ffff00', name: 'Rapid Fire' }
    };
    
    useEffect(() => {
        if (gameState !== 'playing' || !canvasRef.current) return;
        
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = 800;
        canvas.height = 600;
        
        // Spawn wave
        if (!gameRef.current.waveSpawned) {
            gameRef.current.waveSpawned = true;
            const enemyCount = 5 + wave * 2;
            
            for (let i = 0; i < enemyCount; i++) {
                setTimeout(() => {
                    gameRef.current.enemies.push({
                        x: 0, y: 300,
                        health: 40 + wave * 15,
                        maxHealth: 40 + wave * 15,
                        speed: 0.8 + wave * 0.1,
                        pathIndex: 0,
                        reward: 15
                    });
                }, i * 800);
            }
        }
        
        const gameLoop = () => {
            // Clear
            ctx.fillStyle = '#0f0c29';
            ctx.fillRect(0, 0, 800, 600);
            
            // Draw path with glow
            ctx.strokeStyle = 'rgba(0,242,255,0.4)';
            ctx.lineWidth = 45;
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#00f2ff';
            ctx.beginPath();
            gameRef.current.path.forEach((p, i) => {
                if (i === 0) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            });
            ctx.stroke();
            ctx.shadowBlur = 0;
            
            // Update and draw enemies
            for (let i = gameRef.current.enemies.length - 1; i >= 0; i--) {
                const enemy = gameRef.current.enemies[i];
                const target = gameRef.current.path[enemy.pathIndex + 1];
                
                if (target) {
                    const dx = target.x - enemy.x;
                    const dy = target.y - enemy.y;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    
                    if (dist < 5) {
                        enemy.pathIndex++;
                    } else {
                        enemy.x += (dx/dist) * enemy.speed;
                        enemy.y += (dy/dist) * enemy.speed;
                    }
                } else {
                    // Enemy reached end
                    setLives(l => {
                        const newLives = l - 1;
                        if (newLives <= 0) {
                            setGameState('lost');
                            if (window.soundManager) window.soundManager.play('lose');
                        }
                        return newLives;
                    });
                    gameRef.current.enemies.splice(i, 1);
                    if (window.soundManager) window.soundManager.play('wrong');
                    continue;
                }
                
                // Draw enemy with glow
                ctx.fillStyle = '#ff0000';
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#ff0000';
                ctx.beginPath();
                ctx.arc(enemy.x, enemy.y, 14, 0, Math.PI*2);
                ctx.fill();
                ctx.shadowBlur = 0;
                
                // Health bar
                ctx.fillStyle = 'rgba(0,0,0,0.5)';
                ctx.fillRect(enemy.x-14, enemy.y-22, 28, 4);
                ctx.fillStyle = '#00ff00';
                ctx.fillRect(enemy.x-14, enemy.y-22, 28*(enemy.health/enemy.maxHealth), 4);
            }
            
            // Update and draw towers
            gameRef.current.towers.forEach(tower => {
                // Draw tower with glow
                ctx.fillStyle = tower.color;
                ctx.shadowBlur = 20;
                ctx.shadowColor = tower.color;
                ctx.fillRect(tower.x-18, tower.y-18, 36, 36);
                ctx.shadowBlur = 0;
                
                // Draw range circle
                ctx.strokeStyle = `${tower.color}22`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(tower.x, tower.y, tower.range, 0, Math.PI*2);
                ctx.stroke();
                
                // Fire at enemies
                tower.cooldown--;
                if (tower.cooldown <= 0) {
                    let nearest = null;
                    let minDist = tower.range;
                    
                    gameRef.current.enemies.forEach(enemy => {
                        const dx = enemy.x - tower.x;
                        const dy = enemy.y - tower.y;
                        const dist = Math.sqrt(dx*dx + dy*dy);
                        if (dist < minDist) {
                            minDist = dist;
                            nearest = enemy;
                        }
                    });
                    
                    if (nearest) {
                        gameRef.current.projectiles.push({
                            x: tower.x, y: tower.y,
                            target: nearest,
                            damage: tower.damage,
                            speed: 6,
                            color: tower.color
                        });
                        tower.cooldown = tower.fireRate;
                        if (window.soundManager) window.soundManager.play('click');
                    }
                }
            });
            
            // Update and draw projectiles
            for (let i = gameRef.current.projectiles.length - 1; i >= 0; i--) {
                const proj = gameRef.current.projectiles[i];
                
                if (!proj.target || proj.target.health <= 0) {
                    gameRef.current.projectiles.splice(i, 1);
                    continue;
                }
                
                const dx = proj.target.x - proj.x;
                const dy = proj.target.y - proj.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                
                if (dist < 12) {
                    proj.target.health -= proj.damage;
                    if (proj.target.health <= 0) {
                        const idx = gameRef.current.enemies.indexOf(proj.target);
                        if (idx > -1) {
                            gameRef.current.enemies.splice(idx, 1);
                            setScore(s => s + 10);
                            setMoney(m => m + proj.target.reward);
                            if (window.soundManager) window.soundManager.play('powerup');
                        }
                    }
                    gameRef.current.projectiles.splice(i, 1);
                } else {
                    proj.x += (dx/dist) * proj.speed;
                    proj.y += (dy/dist) * proj.speed;
                    
                    ctx.fillStyle = proj.color;
                    ctx.shadowBlur = 12;
                    ctx.shadowColor = proj.color;
                    ctx.beginPath();
                    ctx.arc(proj.x, proj.y, 5, 0, Math.PI*2);
                    ctx.fill();
                    ctx.shadowBlur = 0;
                }
            }
            
            // Check wave complete
            if (gameRef.current.enemies.length === 0 && gameRef.current.waveSpawned) {
                if (wave >= 10) {
                    setGameState('won');
                    if (window.soundManager) window.soundManager.play('win');
                    onGameEnd(score, true);
                    return;
                }
                setWave(w => w + 1);
                setMoney(m => m + 75);
                gameRef.current.waveSpawned = false;
            }
            
            if (gameState === 'playing') {
                gameRef.current.animationId = requestAnimationFrame(gameLoop);
            }
        };
        
        gameLoop();
        
        return () => {
            if (gameRef.current.animationId) {
                cancelAnimationFrame(gameRef.current.animationId);
            }
        };
    }, [gameState, wave, lives, score]);
    
    const placeTower = (e) => {
        if (gameState !== 'playing') return;
        
        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const tower = towerTypes[selectedTower];
        
        if (money < tower.cost) {
            if (window.soundManager) window.soundManager.play('wrong');
            return;
        }
        
        // Check if on path
        const onPath = gameRef.current.path.some(p => {
            const dx = p.x - x;
            const dy = p.y - y;
            return Math.sqrt(dx*dx + dy*dy) < 50;
        });
        
        if (onPath) {
            if (window.soundManager) window.soundManager.play('wrong');
            return;
        }
        
        gameRef.current.towers.push({
            x, y,
            damage: tower.damage,
            range: tower.range,
            fireRate: tower.fireRate,
            cooldown: 0,
            color: tower.color
        });
        
        setMoney(m => m - tower.cost);
        if (window.soundManager) window.soundManager.play('click');
    };
    
    return (
        <div style={{textAlign:'center', padding:'20px'}}>
            <h2 style={{color:'#00f2ff', fontSize:'2.5em', fontFamily:'Orbitron', textShadow:'0 0 20px #00f2ff'}}>
                🏰 Tower Defense
            </h2>
            
            {gameState === 'menu' && (
                <div style={{marginTop:'50px'}}>
                    <p style={{fontSize:'1.3em', marginBottom:'30px', color:'rgba(255,255,255,0.9)', lineHeight:'1.8'}}>
                        🎯 Defend against 10 waves of enemies!<br/>
                        💰 Place towers strategically<br/>
                        🏆 Survive all waves to WIN!
                    </p>
                    <button className="btn btn-primary" onClick={() => {
                        setGameState('playing');
                        if (window.soundManager) window.soundManager.play('powerup');
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🚀 START GAME
                    </button>
                </div>
            )}
            
            {gameState === 'playing' && (
                <>
                    <div style={{display:'flex', justifyContent:'space-around', marginBottom:'20px', fontSize:'1.3em', fontWeight:'bold'}}>
                        <div style={{color:'#ffff00'}}>💰 ${money}</div>
                        <div style={{color:'#ff0000'}}>❤️ {lives} Lives</div>
                        <div style={{color:'#00f2ff'}}>🌊 Wave {wave}/10</div>
                        <div style={{color:'#00ff00'}}>⭐ {score}</div>
                    </div>
                    
                    <div style={{display:'flex', gap:'10px', justifyContent:'center', marginBottom:'20px'}}>
                        {Object.entries(towerTypes).map(([key, type]) => (
                            <button
                                key={key}
                                className={`btn ${selectedTower === key ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => {
                                    setSelectedTower(key);
                                    if (window.soundManager) window.soundManager.play('move');
                                }}
                                style={{padding:'12px 25px', fontSize:'1.1em'}}
                            >
                                {type.name}<br/>${type.cost}
                            </button>
                        ))}
                    </div>
                    
                    <canvas
                        ref={canvasRef}
                        onClick={placeTower}
                        style={{
                            border:'3px solid #00f2ff',
                            borderRadius:'15px',
                            cursor:'crosshair',
                            boxShadow:'0 0 40px rgba(0,242,255,0.5)'
                        }}
                    />
                    
                    <p style={{marginTop:'20px', color:'rgba(255,255,255,0.8)', fontSize:'1.1em'}}>
                        💡 Click on map to place {towerTypes[selectedTower].name} • Avoid the blue path!
                    </p>
                </>
            )}
            
            {gameState === 'won' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#00ff00', marginBottom:'30px', textShadow:'0 0 30px #00ff00'}}>
                        🎉 VICTORY! 🎉
                    </h3>
                    <p style={{fontSize:'2em', marginBottom:'20px', color:'#ffff00'}}>
                        You defended all 10 waves!
                    </p>
                    <p style={{fontSize:'1.8em', marginBottom:'40px', color:'#00f2ff'}}>
                        Final Score: {score}
                    </p>
                    <button className="btn btn-primary" onClick={() => {
                        setGameState('menu');
                        setScore(0);
                        setMoney(200);
                        setLives(10);
                        setWave(1);
                        gameRef.current.towers = [];
                        gameRef.current.enemies = [];
                        gameRef.current.projectiles = [];
                        gameRef.current.waveSpawned = false;
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🔄 PLAY AGAIN
                    </button>
                </div>
            )}
            
            {gameState === 'lost' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#ff0000', marginBottom:'30px', textShadow:'0 0 30px #ff0000'}}>
                        💀 GAME OVER 💀
                    </h3>
                    <p style={{fontSize:'1.8em', marginBottom:'20px', color:'rgba(255,255,255,0.9)'}}>
                        You survived {wave - 1} waves
                    </p>
                    <p style={{fontSize:'1.8em', marginBottom:'40px', color:'#00f2ff'}}>
                        Final Score: {score}
                    </p>
                    <button className="btn btn-primary" onClick={() => {
                        setGameState('menu');
                        setScore(0);
                        setMoney(200);
                        setLives(10);
                        setWave(1);
                        gameRef.current.towers = [];
                        gameRef.current.enemies = [];
                        gameRef.current.projectiles = [];
                        gameRef.current.waveSpawned = false;
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🔄 TRY AGAIN
                    </button>
                </div>
            )}
        </div>
    );
};


// ============================================
// GAME 2: MAZE RUNNER - COMPLETE VERSION
// ============================================
window.MazeRunnerGame = function({ onGameEnd }) {
    const canvasRef = useRef(null);
    const [gameState, setGameState] = useState('menu');
    const [score, setScore] = useState(0);
    const [time, setTime] = useState(60);
    const [level, setLevel] = useState(1);
    
    const playerRef = useRef({ x: 1, y: 1 });
    const keysRef = useRef({});
    const mazeRef = useRef(null);
    const timerRef = useRef(null);
    
    useEffect(() => {
        if (gameState !== 'playing' || !canvasRef.current) return;
        
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = 600;
        canvas.height = 600;
        
        // Generate maze
        const size = 15 + level * 2;
        const maze = Array(size).fill().map(() => Array(size).fill(1));
        
        const carve = (x, y) => {
            maze[y][x] = 0;
            const dirs = [[0,-2],[2,0],[0,2],[-2,0]].sort(() => Math.random()-0.5);
            for (const [dx,dy] of dirs) {
                const nx = x+dx, ny = y+dy;
                if (nx > 0 && nx < size-1 && ny > 0 && ny < size-1 && maze[ny][nx] === 1) {
                    maze[y+dy/2][x+dx/2] = 0;
                    carve(nx, ny);
                }
            }
        };
        
        carve(1, 1);
        maze[1][1] = 0;
        maze[size-2][size-2] = 0;
        mazeRef.current = maze;
        
        playerRef.current = { x: 1, y: 1 };
        
        // Timer
        timerRef.current = setInterval(() => {
            setTime(t => {
                if (t <= 1) {
                    setGameState('lost');
                    if (window.soundManager) window.soundManager.play('lose');
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
        
        const handleKey = (e) => {
            keysRef.current[e.key] = e.type === 'keydown';
        };
        
        window.addEventListener('keydown', handleKey);
        window.addEventListener('keyup', handleKey);
        
        const gameLoop = () => {
            const speed = 0.12;
            let newX = playerRef.current.x;
            let newY = playerRef.current.y;
            
            if (keysRef.current['ArrowUp'] || keysRef.current['w']) newY -= speed;
            if (keysRef.current['ArrowDown'] || keysRef.current['s']) newY += speed;
            if (keysRef.current['ArrowLeft'] || keysRef.current['a']) newX -= speed;
            if (keysRef.current['ArrowRight'] || keysRef.current['d']) newX += speed;
            
            const gridX = Math.floor(newX);
            const gridY = Math.floor(newY);
            
            if (mazeRef.current[gridY] && mazeRef.current[gridY][gridX] === 0) {
                playerRef.current.x = newX;
                playerRef.current.y = newY;
            }
            
            // Check win
            const exitX = size - 2;
            const exitY = size - 2;
            if (Math.abs(playerRef.current.x - exitX) < 0.5 && Math.abs(playerRef.current.y - exitY) < 0.5) {
                const timeBonus = time * 10;
                setScore(s => s + 100 + timeBonus);
                
                if (level >= 5) {
                    setGameState('won');
                    if (window.soundManager) window.soundManager.play('win');
                    onGameEnd(score + 100 + timeBonus, true);
                } else {
                    setLevel(l => l + 1);
                    setTime(60);
                    if (window.soundManager) window.soundManager.play('powerup');
                }
                return;
            }
            
            // Draw
            ctx.fillStyle = '#0f0c29';
            ctx.fillRect(0, 0, 600, 600);
            
            const cellSize = 600 / size;
            for (let y = 0; y < size; y++) {
                for (let x = 0; x < size; x++) {
                    if (mazeRef.current[y][x] === 1) {
                        ctx.fillStyle = '#1a1a2e';
                        ctx.fillRect(x*cellSize, y*cellSize, cellSize, cellSize);
                        ctx.strokeStyle = '#16213e';
                        ctx.strokeRect(x*cellSize, y*cellSize, cellSize, cellSize);
                    }
                }
            }
            
            // Draw exit with glow
            ctx.fillStyle = '#00ff00';
            ctx.shadowBlur = 25;
            ctx.shadowColor = '#00ff00';
            ctx.fillRect(exitX*cellSize+2, exitY*cellSize+2, cellSize-4, cellSize-4);
            ctx.shadowBlur = 0;
            
            // Draw player with glow
            ctx.fillStyle = '#00f2ff';
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#00f2ff';
            ctx.beginPath();
            ctx.arc((playerRef.current.x+0.5)*cellSize, (playerRef.current.y+0.5)*cellSize, cellSize/3, 0, Math.PI*2);
            ctx.fill();
            ctx.shadowBlur = 0;
            
            if (gameState === 'playing') {
                requestAnimationFrame(gameLoop);
            }
        };
        
        gameLoop();
        
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            window.removeEventListener('keydown', handleKey);
            window.removeEventListener('keyup', handleKey);
        };
    }, [gameState, level]);
    
    return (
        <div style={{textAlign:'center', padding:'20px'}}>
            <h2 style={{color:'#00f2ff', fontSize:'2.5em', fontFamily:'Orbitron', textShadow:'0 0 20px #00f2ff'}}>
                👻 Maze Runner
            </h2>
            
            {gameState === 'menu' && (
                <div style={{marginTop:'50px'}}>
                    <p style={{fontSize:'1.3em', marginBottom:'30px', color:'rgba(255,255,255,0.9)', lineHeight:'1.8'}}>
                        🎯 Complete 5 levels of mazes!<br/>
                        ⏱️ Beat the timer<br/>
                        🏆 Reach the green exit!
                    </p>
                    <button className="btn btn-primary" onClick={() => {
                        setGameState('playing');
                        setLevel(1);
                        setScore(0);
                        setTime(60);
                        if (window.soundManager) window.soundManager.play('powerup');
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🚀 START GAME
                    </button>
                </div>
            )}
            
            {gameState === 'playing' && (
                <>
                    <div style={{display:'flex', justifyContent:'space-around', marginBottom:'20px', fontSize:'1.3em', fontWeight:'bold'}}>
                        <div style={{color:'#00f2ff'}}>📍 Level {level}/5</div>
                        <div style={{color: time < 10 ? '#ff0000' : '#ffff00'}}>⏱️ {time}s</div>
                        <div style={{color:'#00ff00'}}>⭐ {score}</div>
                    </div>
                    
                    <canvas
                        ref={canvasRef}
                        style={{
                            border:'3px solid #00f2ff',
                            borderRadius:'15px',
                            boxShadow:'0 0 40px rgba(0,242,255,0.5)'
                        }}
                    />
                    
                    <p style={{marginTop:'20px', color:'rgba(255,255,255,0.8)', fontSize:'1.1em'}}>
                        🎮 Use Arrow Keys or WASD • 🔵 You • 🟢 Exit
                    </p>
                </>
            )}
            
            {gameState === 'won' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#00ff00', marginBottom:'30px', textShadow:'0 0 30px #00ff00'}}>
                        🎉 ALL LEVELS COMPLETE! 🎉
                    </h3>
                    <p style={{fontSize:'2em', marginBottom:'20px', color:'#ffff00'}}>
                        You're a Maze Master!
                    </p>
                    <p style={{fontSize:'1.8em', marginBottom:'40px', color:'#00f2ff'}}>
                        Final Score: {score}
                    </p>
                    <button className="btn btn-primary" onClick={() => setGameState('menu')} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🔄 PLAY AGAIN
                    </button>
                </div>
            )}
            
            {gameState === 'lost' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#ff0000', marginBottom:'30px', textShadow:'0 0 30px #ff0000'}}>
                        ⏰ TIME'S UP! ⏰
                    </h3>
                    <p style={{fontSize:'1.8em', marginBottom:'20px', color:'rgba(255,255,255,0.9)'}}>
                        You reached Level {level}
                    </p>
                    <p style={{fontSize:'1.8em', marginBottom:'40px', color:'#00f2ff'}}>
                        Score: {score}
                    </p>
                    <button className="btn btn-primary" onClick={() => setGameState('menu')} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🔄 TRY AGAIN
                    </button>
                </div>
            )}
        </div>
    );
};


// ============================================
// GAME 3: MEMORY MASTER - WITH AI OPPONENT
// ============================================
window.MemoryMasterGame = function({ onGameEnd }) {
    const [gameState, setGameState] = useState('menu');
    const [cards, setCards] = useState([]);
    const [flipped, setFlipped] = useState([]);
    const [matched, setMatched] = useState([]);
    const [playerScore, setPlayerScore] = useState(0);
    const [aiScore, setAiScore] = useState(0);
    const [isAiTurn, setIsAiTurn] = useState(false);
    const [level, setLevel] = useState(1);
    
    const symbols = ['🎮', '🎯', '🎪', '🎨', '🎭', '🎬', '🎤', '🎸', '🎲', '🎰', '🎹', '🎺'];
    
    const initGame = () => {
        const pairCount = 6 + level;
        const gameSymbols = symbols.slice(0, pairCount);
        const gameCards = [...gameSymbols, ...gameSymbols]
            .map((symbol, i) => ({id: i, symbol}))
            .sort(() => Math.random() - 0.5);
        
        setCards(gameCards);
        setFlipped([]);
        setMatched([]);
        setIsAiTurn(false);
        setGameState('playing');
    };
    
    const handleClick = (index) => {
        if (isAiTurn || flipped.length >= 2 || flipped.includes(index) || matched.includes(index)) return;
        
        const newFlipped = [...flipped, index];
        setFlipped(newFlipped);
        if (window.soundManager) window.soundManager.play('click');
        
        if (newFlipped.length === 2) {
            const [first, second] = newFlipped;
            
            if (cards[first].symbol === cards[second].symbol) {
                setTimeout(() => {
                    setMatched(m => [...m, first, second]);
                    setFlipped([]);
                    setPlayerScore(s => s + 10);
                    if (window.soundManager) window.soundManager.play('win');
                    
                    if (matched.length + 2 === cards.length) {
                        checkGameEnd();
                    }
                }, 600);
            } else {
                setTimeout(() => {
                    setFlipped([]);
                    if (window.soundManager) window.soundManager.play('wrong');
                    setTimeout(() => aiTurn(), 500);
                }, 1000);
            }
        }
    };
    
    const aiTurn = () => {
        if (matched.length === cards.length) return;
        
        setIsAiTurn(true);
        
        const available = cards.map((_, i) => i).filter(i => !matched.includes(i));
        if (available.length < 2) {
            setIsAiTurn(false);
            return;
        }
        
        const first = available[Math.floor(Math.random() * available.length)];
        const remaining = available.filter(i => i !== first);
        const second = remaining[Math.floor(Math.random() * remaining.length)];
        
        setTimeout(() => {
            setFlipped([first]);
            if (window.soundManager) window.soundManager.play('move');
        }, 800);
        
        setTimeout(() => {
            setFlipped([first, second]);
            if (window.soundManager) window.soundManager.play('move');
            
            if (cards[first].symbol === cards[second].symbol) {
                setTimeout(() => {
                    setMatched(m => [...m, first, second]);
                    setFlipped([]);
                    setAiScore(s => s + 10);
                    if (window.soundManager) window.soundManager.play('powerup');
                    
                    if (matched.length + 2 === cards.length) {
                        checkGameEnd();
                    } else {
                        setIsAiTurn(false);
                    }
                }, 600);
            } else {
                setTimeout(() => {
                    setFlipped([]);
                    setIsAiTurn(false);
                }, 1000);
            }
        }, 1800);
    };
    
    const checkGameEnd = () => {
        setTimeout(() => {
            if (playerScore > aiScore) {
                if (level >= 3) {
                    setGameState('won');
                    if (window.soundManager) window.soundManager.play('win');
                    onGameEnd(playerScore, true);
                } else {
                    setLevel(l => l + 1);
                    setGameState('levelup');
                    if (window.soundManager) window.soundManager.play('powerup');
                }
            } else {
                setGameState('lost');
                if (window.soundManager) window.soundManager.play('lose');
                onGameEnd(playerScore, false);
            }
        }, 1000);
    };
    
    return (
        <div style={{textAlign:'center', padding:'20px'}}>
            <h2 style={{color:'#00f2ff', fontSize:'2.5em', fontFamily:'Orbitron', textShadow:'0 0 20px #00f2ff'}}>
                🎴 Memory Master
            </h2>
            
            {gameState === 'menu' && (
                <div style={{marginTop:'50px'}}>
                    <p style={{fontSize:'1.3em', marginBottom:'30px', color:'rgba(255,255,255,0.9)', lineHeight:'1.8'}}>
                        🎯 Beat AI in 3 levels!<br/>
                        🧠 Match cards faster<br/>
                        🏆 Win all 3 levels!
                    </p>
                    <button className="btn btn-primary" onClick={() => {
                        setLevel(1);
                        setPlayerScore(0);
                        setAiScore(0);
                        initGame();
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🚀 START GAME
                    </button>
                </div>
            )}
            
            {gameState === 'playing' && (
                <>
                    <div style={{display:'flex', justifyContent:'space-around', marginBottom:'20px', fontSize:'1.3em', fontWeight:'bold'}}>
                        <div style={{color:'#00f2ff'}}>👤 You: {playerScore}</div>
                        <div style={{color:'#ffff00'}}>📍 Level {level}/3</div>
                        <div style={{color:'#ff0000'}}>🤖 AI: {aiScore}</div>
                    </div>
                    
                    {isAiTurn && (
                        <div style={{marginBottom:'20px', fontSize:'1.2em', color:'#ff0000', animation:'pulse 1s infinite'}}>
                            🤖 AI is thinking...
                        </div>
                    )}
                    
                    <div style={{
                        display:'grid',
                        gridTemplateColumns:`repeat(${Math.ceil(Math.sqrt(cards.length))}, 1fr)`,
                        gap:'15px',
                        maxWidth:'600px',
                        margin:'0 auto',
                        padding:'20px'
                    }}>
                        {cards.map((card, i) => (
                            <div
                                key={card.id}
                                onClick={() => handleClick(i)}
                                style={{
                                    width:'90px',
                                    height:'90px',
                                    background: matched.includes(i) 
                                        ? 'linear-gradient(135deg, #00ff00 0%, #00ff88 100%)'
                                        : flipped.includes(i)
                                        ? 'linear-gradient(135deg, #667eea 0%, #00f2ff 100%)'
                                        : 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
                                    border:'2px solid rgba(255,255,255,0.3)',
                                    borderRadius:'15px',
                                    display:'flex',
                                    alignItems:'center',
                                    justifyContent:'center',
                                    fontSize:'2.5em',
                                    cursor: matched.includes(i) || isAiTurn ? 'default' : 'pointer',
                                    transition:'all 0.3s ease',
                                    transform: flipped.includes(i) || matched.includes(i) ? 'scale(1.05)' : 'scale(1)',
                                    boxShadow: matched.includes(i) 
                                        ? '0 0 25px rgba(0, 255, 0, 0.6)'
                                        : flipped.includes(i)
                                        ? '0 0 25px rgba(0, 242, 255, 0.6)'
                                        : '0 5px 15px rgba(0,0,0,0.3)',
                                    opacity: matched.includes(i) ? 0.7 : 1
                                }}
                            >
                                {(flipped.includes(i) || matched.includes(i)) ? card.symbol : '?'}
                            </div>
                        ))}
                    </div>
                </>
            )}
            
            {gameState === 'levelup' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#00ff00', marginBottom:'30px', textShadow:'0 0 30px #00ff00'}}>
                        🎉 LEVEL {level - 1} COMPLETE! 🎉
                    </h3>
                    <p style={{fontSize:'2em', marginBottom:'40px', color:'#ffff00'}}>
                        You beat the AI!
                    </p>
                    <button className="btn btn-primary" onClick={initGame} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        ➡️ NEXT LEVEL
                    </button>
                </div>
            )}
            
            {gameState === 'won' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#00ff00', marginBottom:'30px', textShadow:'0 0 30px #00ff00'}}>
                        🏆 CHAMPION! 🏆
                    </h3>
                    <p style={{fontSize:'2em', marginBottom:'20px', color:'#ffff00'}}>
                        You beat AI in all 3 levels!
                    </p>
                    <p style={{fontSize:'1.8em', marginBottom:'40px', color:'#00f2ff'}}>
                        Final Score: {playerScore}
                    </p>
                    <button className="btn btn-primary" onClick={() => setGameState('menu')} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🔄 PLAY AGAIN
                    </button>
                </div>
            )}
            
            {gameState === 'lost' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#ff0000', marginBottom:'30px', textShadow:'0 0 30px #ff0000'}}>
                        🤖 AI WINS! 🤖
                    </h3>
                    <p style={{fontSize:'1.8em', marginBottom:'20px', color:'rgba(255,255,255,0.9)'}}>
                        AI Score: {aiScore} | Your Score: {playerScore}
                    </p>
                    <p style={{fontSize:'1.5em', marginBottom:'40px', color:'#ffff00'}}>
                        You reached Level {level}
                    </p>
                    <button className="btn btn-primary" onClick={() => setGameState('menu')} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🔄 TRY AGAIN
                    </button>
                </div>
            )}
        </div>
    );
};

// Games 4-6 are loaded from games-4-5-6.js
// Don't define them here to avoid conflicts


