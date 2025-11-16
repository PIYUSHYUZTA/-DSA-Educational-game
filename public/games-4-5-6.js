// GAMES 4, 5, 6 - COMPLETE IMPLEMENTATIONS
const { useState, useRef, useEffect } = React;

// ============================================
// GAME 4: SORTING RACE - COMPLETE
// ============================================
window.SortingRaceGame = function({ onGameEnd }) {
    const canvasRef = useRef(null);
    const [gameState, setGameState] = useState('menu');
    const [playerArray, setPlayerArray] = useState([]);
    const [aiArray, setAiArray] = useState([]);
    const [score, setScore] = useState(0);
    const [level, setLevel] = useState(1);
    const [playerSorted, setPlayerSorted] = useState(false);
    const [aiProgress, setAiProgress] = useState(0);
    
    const dragRef = useRef({ dragging: null, dragIndex: null });
    
    const generateArray = (size) => {
        return Array.from({length: size}, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    };
    
    const startGame = () => {
        const size = 8 + level;
        const arr = generateArray(size);
        setPlayerArray([...arr]);
        setAiArray([...arr]);
        setPlayerSorted(false);
        setAiProgress(0);
        setGameState('playing');
        if (window.soundManager) window.soundManager.play('powerup');
    };
    
    useEffect(() => {
        if (gameState !== 'playing' || !canvasRef.current) return;
        
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = 800;
        canvas.height = 500;
        
        let aiStep = 0;
        let aiDelay = 0;
        
        const gameLoop = () => {
            ctx.fillStyle = '#0f0c29';
            ctx.fillRect(0, 0, 800, 500);
            
            // Draw player array
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 18px Orbitron';
            ctx.fillText('YOUR ARRAY (Drag to sort)', 50, 40);
            
            const barWidth = 60;
            const spacing = 10;
            
            playerArray.forEach((num, i) => {
                const x = 50 + i * (barWidth + spacing);
                const y = 80;
                const height = num * 20;
                
                ctx.fillStyle = playerSorted ? '#00ff00' : '#00f2ff';
                ctx.shadowBlur = 15;
                ctx.shadowColor = playerSorted ? '#00ff00' : '#00f2ff';
                ctx.fillRect(x, y + 200 - height, barWidth, height);
                ctx.shadowBlur = 0;
                
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 24px Orbitron';
                ctx.textAlign = 'center';
                ctx.fillText(num, x + barWidth/2, y + 220);
            });
            
            // Draw AI array
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 18px Orbitron';
            ctx.textAlign = 'left';
            ctx.fillText('AI ARRAY (Bubble Sort)', 50, 320);
            
            aiArray.forEach((num, i) => {
                const x = 50 + i * (barWidth + spacing);
                const y = 360;
                const height = num * 20;
                
                const aiSorted = aiProgress >= aiArray.length * aiArray.length;
                ctx.fillStyle = aiSorted ? '#ff0000' : '#ff00ff';
                ctx.shadowBlur = 15;
                ctx.shadowColor = aiSorted ? '#ff0000' : '#ff00ff';
                ctx.fillRect(x, y + 200 - height, barWidth, height);
                ctx.shadowBlur = 0;
                
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 24px Orbitron';
                ctx.textAlign = 'center';
                ctx.fillText(num, x + barWidth/2, y + 220);
            });
            
            // AI sorting
            if (aiDelay++ > 20 && aiProgress < aiArray.length * aiArray.length) {
                aiDelay = 0;
                const newArr = [...aiArray];
                let swapped = false;
                
                for (let i = 0; i < newArr.length - 1; i++) {
                    if (newArr[i] > newArr[i + 1]) {
                        [newArr[i], newArr[i + 1]] = [newArr[i + 1], newArr[i]];
                        swapped = true;
                        break;
                    }
                }
                
                setAiArray(newArr);
                setAiProgress(p => p + 1);
                
                if (!swapped) {
                    // AI finished
                    if (!playerSorted) {
                        setTimeout(() => {
                            setGameState('lost');
                            if (window.soundManager) window.soundManager.play('lose');
                            onGameEnd(score, false);
                        }, 500);
                        return;
                    }
                }
            }
            
            if (gameState === 'playing') {
                requestAnimationFrame(gameLoop);
            }
        };
        
        gameLoop();
    }, [gameState, playerArray, aiArray, playerSorted, aiProgress]);
    
    const handleMouseDown = (e) => {
        if (playerSorted || gameState !== 'playing') return;
        
        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Check if clicking in player area
        if (y > 80 && y < 300) {
            const barWidth = 60;
            const spacing = 10;
            const index = Math.floor((x - 50) / (barWidth + spacing));
            if (index >= 0 && index < playerArray.length) {
                dragRef.current.dragging = true;
                dragRef.current.dragIndex = index;
                if (window.soundManager) window.soundManager.play('click');
            }
        }
    };
    
    const handleMouseMove = (e) => {
        if (!dragRef.current.dragging || playerSorted || gameState !== 'playing') return;
        
        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        
        const barWidth = 60;
        const spacing = 10;
        const newIndex = Math.floor((x - 50) / (barWidth + spacing));
        
        if (newIndex >= 0 && newIndex < playerArray.length && newIndex !== dragRef.current.dragIndex) {
            const arr = [...playerArray];
            const temp = arr[dragRef.current.dragIndex];
            arr[dragRef.current.dragIndex] = arr[newIndex];
            arr[newIndex] = temp;
            setPlayerArray(arr);
            dragRef.current.dragIndex = newIndex;
            if (window.soundManager) window.soundManager.play('move');
        }
    };
    
    const handleMouseUp = () => {
        if (!dragRef.current.dragging) return;
        dragRef.current.dragging = false;
        
        // Check if sorted
        const sorted = playerArray.every((num, i) => i === 0 || num > playerArray[i - 1]);
        if (sorted && !playerSorted) {
            setPlayerSorted(true);
            const timeBonus = 100;
            setScore(s => s + 100 + timeBonus);
            
            if (window.soundManager) window.soundManager.play('win');
            
            setTimeout(() => {
                if (level >= 5) {
                    setGameState('won');
                    onGameEnd(score + 100 + timeBonus, true);
                } else {
                    setLevel(l => l + 1);
                    setGameState('levelup');
                }
            }, 1000);
        }
    };
    
    return (
        <div style={{textAlign:'center', padding:'20px'}}>
            <h2 style={{color:'#00f2ff', fontSize:'2.5em', fontFamily:'Orbitron', textShadow:'0 0 20px #00f2ff'}}>
                📊 Sorting Race
            </h2>
            
            {gameState === 'menu' && (
                <div style={{marginTop:'50px'}}>
                    <p style={{fontSize:'1.3em', marginBottom:'30px', color:'rgba(255,255,255,0.9)', lineHeight:'1.8'}}>
                        🎯 Sort faster than AI!<br/>
                        🔄 Drag bars to sort them<br/>
                        🏆 Beat 5 levels!
                    </p>
                    <button className="btn btn-primary" onClick={startGame} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🚀 START RACE
                    </button>
                </div>
            )}
            
            {gameState === 'playing' && (
                <>
                    <div style={{marginBottom:'20px', fontSize:'1.3em', fontWeight:'bold'}}>
                        <span style={{color:'#ffff00'}}>📍 Level {level}/5</span>
                        {playerSorted && <span style={{color:'#00ff00', marginLeft:'20px'}}>✅ You finished!</span>}
                    </div>
                    
                    <canvas
                        ref={canvasRef}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        style={{
                            border:'3px solid #00f2ff',
                            borderRadius:'15px',
                            cursor:'pointer',
                            boxShadow:'0 0 40px rgba(0,242,255,0.5)'
                        }}
                    />
                    
                    <p style={{marginTop:'20px', color:'rgba(255,255,255,0.8)', fontSize:'1.1em'}}>
                        🖱️ Drag bars to sort in ascending order!
                    </p>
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
                    <button className="btn btn-primary" onClick={startGame} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        ➡️ NEXT LEVEL
                    </button>
                </div>
            )}
            
            {gameState === 'won' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#00ff00', marginBottom:'30px', textShadow:'0 0 30px #00ff00'}}>
                        🏆 SORTING MASTER! 🏆
                    </h3>
                    <p style={{fontSize:'2em', marginBottom:'20px', color:'#ffff00'}}>
                        You beat AI in all 5 levels!
                    </p>
                    <p style={{fontSize:'1.8em', marginBottom:'40px', color:'#00f2ff'}}>
                        Final Score: {score}
                    </p>
                    <button className="btn btn-primary" onClick={() => {
                        setGameState('menu');
                        setLevel(1);
                        setScore(0);
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🔄 PLAY AGAIN
                    </button>
                </div>
            )}
            
            {gameState === 'lost' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#ff0000', marginBottom:'30px', textShadow:'0 0 30px #ff0000'}}>
                        🤖 AI WINS! 🤖
                    </h3>
                    <p style={{fontSize:'1.8em', marginBottom:'40px', color:'rgba(255,255,255,0.9)'}}>
                        AI sorted faster!
                    </p>
                    <button className="btn btn-primary" onClick={() => {
                        setGameState('menu');
                        setLevel(1);
                        setScore(0);
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🔄 TRY AGAIN
                    </button>
                </div>
            )}
        </div>
    );
};


// ============================================
// GAME 5: PATH FINDER - COMPLETE
// ============================================
window.PathFinderGame = function({ onGameEnd }) {
    const canvasRef = useRef(null);
    const [gameState, setGameState] = useState('menu');
    const [score, setScore] = useState(0);
    const [level, setLevel] = useState(1);
    const [playerPath, setPlayerPath] = useState([]);
    const [aiPath, setAiPath] = useState([]);
    
    const gridRef = useRef(null);
    const startRef = useRef({x: 1, y: 1});
    const endRef = useRef({x: 18, y: 18});
    
    const generateGrid = () => {
        const size = 20;
        const grid = Array(size).fill().map(() => Array(size).fill(0));
        
        // Add random obstacles
        for (let i = 0; i < size * 2; i++) {
            const x = Math.floor(Math.random() * (size - 2)) + 1;
            const y = Math.floor(Math.random() * (size - 2)) + 1;
            if ((x !== 1 || y !== 1) && (x !== 18 || y !== 18)) {
                grid[y][x] = 1;
            }
        }
        
        return grid;
    };
    
    const findPathBFS = (grid, start, end) => {
        const queue = [[start.x, start.y, []]];
        const visited = new Set([`${start.x},${start.y}`]);
        
        while (queue.length > 0) {
            const [x, y, path] = queue.shift();
            
            if (x === end.x && y === end.y) {
                return [...path, {x, y}];
            }
            
            const dirs = [[0,-1],[1,0],[0,1],[-1,0]];
            for (const [dx, dy] of dirs) {
                const nx = x + dx, ny = y + dy;
                const key = `${nx},${ny}`;
                
                if (nx >= 0 && nx < grid[0].length && ny >= 0 && ny < grid.length &&
                    grid[ny][nx] === 0 && !visited.has(key)) {
                    visited.add(key);
                    queue.push([nx, ny, [...path, {x, y}]]);
                }
            }
        }
        return [];
    };
    
    const startGame = () => {
        const grid = generateGrid();
        gridRef.current = grid;
        
        const aiPathResult = findPathBFS(grid, startRef.current, endRef.current);
        setAiPath(aiPathResult);
        setPlayerPath([{x: 1, y: 1}]);
        setGameState('playing');
        
        if (window.soundManager) window.soundManager.play('powerup');
    };
    
    useEffect(() => {
        if (gameState !== 'playing' || !canvasRef.current) return;
        
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = 600;
        canvas.height = 600;
        
        let aiProgress = 0;
        
        const gameLoop = () => {
            ctx.fillStyle = '#0f0c29';
            ctx.fillRect(0, 0, 600, 600);
            
            const cellSize = 30;
            
            // Draw grid
            for (let y = 0; y < 20; y++) {
                for (let x = 0; x < 20; x++) {
                    if (gridRef.current[y][x] === 1) {
                        ctx.fillStyle = '#1a1a2e';
                        ctx.fillRect(x*cellSize, y*cellSize, cellSize, cellSize);
                    }
                }
            }
            
            // Draw AI path
            ctx.strokeStyle = 'rgba(255,0,0,0.4)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            for (let i = 0; i < Math.min(aiProgress, aiPath.length); i++) {
                const p = aiPath[i];
                if (i === 0) ctx.moveTo((p.x+0.5)*cellSize, (p.y+0.5)*cellSize);
                else ctx.lineTo((p.x+0.5)*cellSize, (p.y+0.5)*cellSize);
            }
            ctx.stroke();
            
            // Draw player path
            ctx.strokeStyle = 'rgba(0,242,255,0.6)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            playerPath.forEach((p, i) => {
                if (i === 0) ctx.moveTo((p.x+0.5)*cellSize, (p.y+0.5)*cellSize);
                else ctx.lineTo((p.x+0.5)*cellSize, (p.y+0.5)*cellSize);
            });
            ctx.stroke();
            
            // Draw start
            ctx.fillStyle = '#00ff00';
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#00ff00';
            ctx.fillRect(1*cellSize+5, 1*cellSize+5, cellSize-10, cellSize-10);
            ctx.shadowBlur = 0;
            
            // Draw end
            ctx.fillStyle = '#ff0000';
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#ff0000';
            ctx.fillRect(18*cellSize+5, 18*cellSize+5, cellSize-10, cellSize-10);
            ctx.shadowBlur = 0;
            
            // AI progress - MUCH SLOWER so player can actually play!
            aiProgress += 0.05;
            if (aiProgress >= aiPath.length) {
                const lastPlayer = playerPath[playerPath.length - 1];
                if (lastPlayer.x !== 18 || lastPlayer.y !== 18) {
                    setTimeout(() => {
                        setGameState('lost');
                        if (window.soundManager) window.soundManager.play('lose');
                        onGameEnd(score, false);
                    }, 500);
                    return;
                }
            }
            
            if (gameState === 'playing') {
                requestAnimationFrame(gameLoop);
            }
        };
        
        gameLoop();
    }, [gameState, playerPath, aiPath]);
    
    const handleClick = (e) => {
        if (gameState !== 'playing') return;
        
        const rect = canvasRef.current.getBoundingClientRect();
        const size = mazeRef.current.length;
        const cellSize = 600 / size;
        const x = Math.floor((e.clientX - rect.left) / cellSize);
        const y = Math.floor((e.clientY - rect.top) / cellSize);
        
        const last = playerPath[playerPath.length - 1];
        const dx = Math.abs(x - last.x);
        const dy = Math.abs(y - last.y);
        
        if ((dx === 1 && dy === 0) || (dx === 0 && dy === 1)) {
            if (gridRef.current[y] && gridRef.current[y][x] === 0) {
                setPlayerPath(p => [...p, {x, y}]);
                if (window.soundManager) window.soundManager.play('click');
                
                const exitX = size - 2;
                const exitY = size - 2;
                if (x === exitX && y === exitY) {
                    const pathScore = 200 - playerPath.length * 5;
                    setScore(s => s + pathScore);
                    
                    if (level >= 5) {
                        setGameState('won');
                        if (window.soundManager) window.soundManager.play('win');
                        onGameEnd(score + pathScore, true);
                    } else {
                        setLevel(l => l + 1);
                        setGameState('levelup');
                    }
                }
            }
        }
    };
    
    return (
        <div style={{textAlign:'center', padding:'20px'}}>
            <h2 style={{color:'#00f2ff', fontSize:'2.5em', fontFamily:'Orbitron', textShadow:'0 0 20px #00f2ff'}}>
                🎯 Path Finder
            </h2>
            
            {gameState === 'menu' && (
                <div style={{marginTop:'50px'}}>
                    <p style={{fontSize:'1.3em', marginBottom:'30px', color:'rgba(255,255,255,0.9)', lineHeight:'1.8'}}>
                        🎯 Find shortest path!<br/>
                        🤖 Beat AI's pathfinding<br/>
                        🏆 Complete 5 levels!
                    </p>
                    <button className="btn btn-primary" onClick={startGame} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🚀 START GAME
                    </button>
                </div>
            )}
            
            {gameState === 'playing' && (
                <>
                    <div style={{marginBottom:'20px', fontSize:'1.3em', fontWeight:'bold'}}>
                        <span style={{color:'#ffff00'}}>📍 Level {level}/5</span>
                        <span style={{color:'#00f2ff', marginLeft:'20px'}}>Steps: {playerPath.length}</span>
                    </div>
                    
                    <canvas
                        ref={canvasRef}
                        onClick={handleClick}
                        style={{
                            border:'3px solid #00f2ff',
                            borderRadius:'15px',
                            cursor:'pointer',
                            boxShadow:'0 0 40px rgba(0,242,255,0.5)'
                        }}
                    />
                    
                    <p style={{marginTop:'20px', color:'rgba(255,255,255,0.8)', fontSize:'1.1em'}}>
                        🟢 Start • 🔴 End • Click adjacent cells to move!
                    </p>
                </>
            )}
            
            {gameState === 'levelup' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#00ff00', marginBottom:'30px', textShadow:'0 0 30px #00ff00'}}>
                        🎉 LEVEL {level - 1} COMPLETE! 🎉
                    </h3>
                    <button className="btn btn-primary" onClick={startGame} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        ➡️ NEXT LEVEL
                    </button>
                </div>
            )}
            
            {gameState === 'won' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#00ff00', marginBottom:'30px', textShadow:'0 0 30px #00ff00'}}>
                        🏆 PATH MASTER! 🏆
                    </h3>
                    <p style={{fontSize:'1.8em', marginBottom:'40px', color:'#00f2ff'}}>
                        Final Score: {score}
                    </p>
                    <button className="btn btn-primary" onClick={() => {
                        setGameState('menu');
                        setLevel(1);
                        setScore(0);
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🔄 PLAY AGAIN
                    </button>
                </div>
            )}
            
            {gameState === 'lost' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#ff0000', marginBottom:'30px', textShadow:'0 0 30px #ff0000'}}>
                        🤖 AI WINS! 🤖
                    </h3>
                    <button className="btn btn-primary" onClick={() => {
                        setGameState('menu');
                        setLevel(1);
                        setScore(0);
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🔄 TRY AGAIN
                    </button>
                </div>
            )}
        </div>
    );
};


// ============================================
// GAME 6: STACK ATTACK - COMPLETE
// ============================================
window.StackAttackGame = function({ onGameEnd }) {
    const canvasRef = useRef(null);
    const [gameState, setGameState] = useState('menu');
    const [score, setScore] = useState(0);
    const [stackSize, setStackSize] = useState(0);
    const [level, setLevel] = useState(1);
    
    const gameRef = useRef({
        stack: [],
        currentBlock: { y: 0, color: '#00f2ff', speed: 2 },
        animationId: null
    });
    
    const colors = ['#00f2ff', '#ff00ff', '#ffff00', '#00ff00', '#ff0000', '#00ffff'];
    
    useEffect(() => {
        if (gameState !== 'playing' || !canvasRef.current) return;
        
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = 400;
        canvas.height = 600;
        
        gameRef.current.stack = [];
        gameRef.current.currentBlock = {
            y: 0,
            color: colors[Math.floor(Math.random() * colors.length)],
            speed: 2 + level * 0.5
        };
        
        const handleSpace = (e) => {
            if (e.code === 'Space' && gameState === 'playing') {
                e.preventDefault();
                if (gameRef.current.stack.length > 0) {
                    gameRef.current.stack.pop();
                    setStackSize(s => s - 1);
                    setScore(s => Math.max(0, s - 5));
                    if (window.soundManager) window.soundManager.play('wrong');
                }
            }
        };
        
        window.addEventListener('keydown', handleSpace);
        
        const gameLoop = () => {
            ctx.fillStyle = '#0f0c29';
            ctx.fillRect(0, 0, 400, 600);
            
            // Draw stack
            gameRef.current.stack.forEach((block, i) => {
                ctx.fillStyle = block.color;
                ctx.shadowBlur = 15;
                ctx.shadowColor = block.color;
                ctx.fillRect(100, 600 - (i + 1) * 40, 200, 35);
                ctx.shadowBlur = 0;
            });
            
            // Draw current block
            ctx.fillStyle = gameRef.current.currentBlock.color;
            ctx.shadowBlur = 20;
            ctx.shadowColor = gameRef.current.currentBlock.color;
            ctx.fillRect(100, gameRef.current.currentBlock.y, 200, 35);
            ctx.shadowBlur = 0;
            
            // Move block
            gameRef.current.currentBlock.y += gameRef.current.currentBlock.speed;
            
            // Check if block reached bottom or stack
            const stackTop = 600 - gameRef.current.stack.length * 40;
            if (gameRef.current.currentBlock.y >= stackTop - 40) {
                gameRef.current.stack.push({
                    color: gameRef.current.currentBlock.color
                });
                
                const newSize = gameRef.current.stack.length;
                setStackSize(newSize);
                setScore(s => s + 10);
                
                if (window.soundManager) window.soundManager.play('click');
                
                // Check win
                const targetSize = 12 + level * 2;
                if (newSize >= targetSize) {
                    if (level >= 5) {
                        setTimeout(() => {
                            setGameState('won');
                            if (window.soundManager) window.soundManager.play('win');
                            onGameEnd(score + 10, true);
                        }, 500);
                    } else {
                        setTimeout(() => {
                            setLevel(l => l + 1);
                            setGameState('levelup');
                        }, 500);
                    }
                    return;
                }
                
                // New block
                gameRef.current.currentBlock = {
                    y: 0,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    speed: 2 + level * 0.5
                };
            }
            
            // Draw info
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 24px Orbitron';
            ctx.textAlign = 'center';
            ctx.fillText(`Stack: ${gameRef.current.stack.length}/${12 + level * 2}`, 200, 40);
            ctx.fillText(`Score: ${score}`, 200, 70);
            ctx.fillText(`Level: ${level}`, 200, 100);
            
            if (gameState === 'playing') {
                gameRef.current.animationId = requestAnimationFrame(gameLoop);
            }
        };
        
        gameLoop();
        
        return () => {
            window.removeEventListener('keydown', handleSpace);
            if (gameRef.current.animationId) {
                cancelAnimationFrame(gameRef.current.animationId);
            }
        };
    }, [gameState, level, score]);
    
    return (
        <div style={{textAlign:'center', padding:'20px'}}>
            <h2 style={{color:'#00f2ff', fontSize:'2.5em', fontFamily:'Orbitron', textShadow:'0 0 20px #00f2ff'}}>
                🎮 Stack Attack
            </h2>
            
            {gameState === 'menu' && (
                <div style={{marginTop:'50px'}}>
                    <p style={{fontSize:'1.3em', marginBottom:'30px', color:'rgba(255,255,255,0.9)', lineHeight:'1.8'}}>
                        🎯 Stack blocks to target!<br/>
                        ⌨️ Press SPACE to pop<br/>
                        🏆 Complete 5 levels!
                    </p>
                    <button className="btn btn-primary" onClick={() => {
                        setGameState('playing');
                        setScore(0);
                        setStackSize(0);
                        setLevel(1);
                        if (window.soundManager) window.soundManager.play('powerup');
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🚀 START GAME
                    </button>
                </div>
            )}
            
            {gameState === 'playing' && (
                <>
                    <div style={{marginBottom:'20px', fontSize:'1.3em', fontWeight:'bold'}}>
                        <span style={{color:'#ffff00'}}>📍 Level {level}/5</span>
                        <span style={{color:'#00ff00', marginLeft:'20px'}}>Goal: {12 + level * 2} blocks</span>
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
                        ⌨️ Press SPACE to pop the top block (-5 pts)
                    </p>
                </>
            )}
            
            {gameState === 'levelup' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#00ff00', marginBottom:'30px', textShadow:'0 0 30px #00ff00'}}>
                        🎉 LEVEL {level - 1} COMPLETE! 🎉
                    </h3>
                    <button className="btn btn-primary" onClick={() => {
                        setGameState('playing');
                        setStackSize(0);
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        ➡️ NEXT LEVEL
                    </button>
                </div>
            )}
            
            {gameState === 'won' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#00ff00', marginBottom:'30px', textShadow:'0 0 30px #00ff00'}}>
                        🏆 STACK MASTER! 🏆
                    </h3>
                    <p style={{fontSize:'1.8em', marginBottom:'40px', color:'#00f2ff'}}>
                        Final Score: {score}
                    </p>
                    <button className="btn btn-primary" onClick={() => {
                        setGameState('menu');
                        setLevel(1);
                        setScore(0);
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🔄 PLAY AGAIN
                    </button>
                </div>
            )}
            
            {gameState === 'lost' && (
                <div style={{marginTop:'80px'}}>
                    <h3 style={{fontSize:'3em', color:'#ff0000', marginBottom:'30px', textShadow:'0 0 30px #ff0000'}}>
                        💀 STACK OVERFLOW! 💀
                    </h3>
                    <p style={{fontSize:'1.8em', marginBottom:'40px', color:'rgba(255,255,255,0.9)'}}>
                        Score: {score}
                    </p>
                    <button className="btn btn-primary" onClick={() => {
                        setGameState('menu');
                        setLevel(1);
                        setScore(0);
                    }} style={{fontSize:'1.5em', padding:'20px 50px'}}>
                        🔄 TRY AGAIN
                    </button>
                </div>
            )}
        </div>
    );
};


