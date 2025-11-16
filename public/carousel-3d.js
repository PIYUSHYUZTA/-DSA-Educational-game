// 3D Carousel Component for Games
const { useState, useEffect } = React;

function GamesCarousel3D({ games, onGameSelect }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [rotation, setRotation] = useState(0);

    const rotateToIndex = (index) => {
        // Calculate rotation needed
        const anglePerCard = 360 / games.length;
        const targetRotation = -index * anglePerCard;
        
        setRotation(targetRotation);
        setCurrentIndex(index);
        
        // Play sound
        if (window.soundManager) {
            window.soundManager.play('powerup');
        }
    };

    const handleCardClick = (index) => {
        rotateToIndex(index);
    };

    const handleNext = () => {
        const nextIndex = (currentIndex + 1) % games.length;
        rotateToIndex(nextIndex);
        if (window.soundManager) {
            window.soundManager.play('move');
        }
    };

    const handlePrev = () => {
        const prevIndex = (currentIndex - 1 + games.length) % games.length;
        rotateToIndex(prevIndex);
        if (window.soundManager) {
            window.soundManager.play('move');
        }
    };

    const handlePlayGame = () => {
        const currentGame = games[currentIndex];
        if (window.soundManager) {
            window.soundManager.play('click');
        }
        onGameSelect(currentGame.id);
    };

    // Keyboard navigation
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (e.key === 'ArrowLeft') {
                handlePrev();
            } else if (e.key === 'ArrowRight') {
                handleNext();
            } else if (e.key === 'Enter') {
                handlePlayGame();
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [currentIndex]);

    return (
        <div className="games-carousel-container">
            {/* Instructions */}
            <div className="carousel-instructions">
                <span>Click any card</span> to rotate • Use <span>← →</span> arrows • Press <span>Enter</span> to play
            </div>
            
            <div 
                className="games-carousel" 
                style={{ transform: `rotateY(${rotation}deg)` }}
            >
                {games.map((game, index) => (
                    <div
                        key={game.id}
                        className={`carousel-card ${index === currentIndex ? 'active' : ''}`}
                        onClick={() => handleCardClick(index)}
                        onMouseEnter={() => {
                            if (window.soundManager && index !== currentIndex) {
                                window.soundManager.play('move');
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
                            <span style={{
                                color: 'rgba(255,255,255,0.7)', 
                                fontSize: '0.9em', 
                                marginRight: '10px'
                            }}>
                                {game.difficulty}
                            </span>
                            {[...Array(
                                game.difficulty === 'EASY' ? 1 : 
                                game.difficulty === 'MEDIUM' ? 2 : 3
                            )].map((_, i) => (
                                <div key={i} className="difficulty-dot"></div>
                            ))}
                        </div>

                        {index === currentIndex && (
                            <button 
                                className="carousel-play-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handlePlayGame();
                                }}
                            >
                                PLAY NOW ▶
                            </button>
                        )}
                    </div>
                ))}
            </div>

            {/* Navigation Controls */}
            <div className="carousel-nav">
                <button 
                    className="carousel-nav-btn" 
                    onClick={handlePrev}
                    title="Previous (←)"
                >
                    ◀
                </button>
                <button 
                    className="carousel-nav-btn" 
                    onClick={handleNext}
                    title="Next (→)"
                >
                    ▶
                </button>
            </div>

            {/* Active Game Info */}
            <div className={`carousel-info ${currentIndex !== null ? 'show' : ''}`}>
                <h3>{games[currentIndex]?.name}</h3>
                <p>{games[currentIndex]?.description}</p>
            </div>
        </div>
    );
}

// Export for use in main app
window.GamesCarousel3D = GamesCarousel3D;
