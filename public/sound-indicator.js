// Sound Indicator Component
const SoundIndicator = () => {
    const [isMuted, setIsMuted] = React.useState(false);
    const [isPlaying, setIsPlaying] = React.useState(false);

    const toggleSound = () => {
        if (window.soundManager) {
            const newState = window.soundManager.toggleSFX();
            setIsMuted(!newState);
            window.soundManager.play('click');
        }
    };

    // Visualize sound playing
    React.useEffect(() => {
        const originalPlay = window.soundManager.play.bind(window.soundManager);
        window.soundManager.play = (soundName) => {
            setIsPlaying(true);
            setTimeout(() => setIsPlaying(false), 300);
            originalPlay(soundName);
        };
    }, []);

    return (
        <div 
            className={`sound-indicator ${isMuted ? 'muted' : ''} ${isPlaying ? 'playing' : ''}`}
            onClick={toggleSound}
            title={isMuted ? 'Unmute Sounds' : 'Mute Sounds'}
        >
            {isMuted ? '🔇' : '🔊'}
        </div>
    );
};

// Add to window for global access
window.SoundIndicator = SoundIndicator;
