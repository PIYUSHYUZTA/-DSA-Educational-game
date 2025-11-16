// Professional Settings Panel Component
function SettingsPanel({ isOpen, onClose }) {
    const [musicVolume, setMusicVolume] = useState(30);
    const [sfxVolume, setSfxVolume] = useState(50);
    const [musicEnabled, setMusicEnabled] = useState(true);
    const [sfxEnabled, setSfxEnabled] = useState(true);
    
    if (!isOpen) return null;
    
    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            animation: 'fadeIn 0.3s'
        }}>
            <div style={{
                background: 'linear-gradient(135deg, rgba(15, 12, 41, 0.95), rgba(48, 43, 99, 0.95))',
                backdropFilter: 'blur(20px)',
                border: '2px solid rgba(0, 242, 255, 0.3)',
                borderRadius: '30px',
                padding: '40px',
                maxWidth: '500px',
                width: '90%',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
                animation: 'slideUp 0.4s'
            }}>
                <h2 style={{
                    fontFamily: 'Orbitron',
                    color: '#00f2ff',
                    marginBottom: '30px',
                    textAlign: 'center',
                    fontSize: '2em'
                }}>
                    ⚙️ Settings
                </h2>
                
                <div style={{marginBottom: '30px'}}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '15px'
                    }}>
                        <label style={{fontSize: '1.2em'}}>🎵 Music</label>
                        <button 
                            onClick={() => {
                                const newState = window.soundManager.toggleMusic();
                                setMusicEnabled(newState);
                            }}
                            style={{
                                padding: '8px 20px',
                                borderRadius: '10px',
                                border: 'none',
                                background: musicEnabled ? '#22c55e' : '#ef4444',
                                color: 'white',
                                cursor: 'pointer',
                                fontWeight: 'bold'
                            }}
                        >
                            {musicEnabled ? 'ON' : 'OFF'}
                        </button>
                    </div>
                    <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={musicVolume}
                        onChange={(e) => {
                            setMusicVolume(e.target.value);
                            window.soundManager.setMusicVolume(e.target.value / 100);
                        }}
                        style={{width: '100%'}}
                    />
                </div>
                
                <div style={{marginBottom: '30px'}}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '15px'
                    }}>
                        <label style={{fontSize: '1.2em'}}>🔊 Sound Effects</label>
                        <button 
                            onClick={() => {
                                const newState = window.soundManager.toggleSFX();
                                setSfxEnabled(newState);
                            }}
                            style={{
                                padding: '8px 20px',
                                borderRadius: '10px',
                                border: 'none',
                                background: sfxEnabled ? '#22c55e' : '#ef4444',
                                color: 'white',
                                cursor: 'pointer',
                                fontWeight: 'bold'
                            }}
                        >
                            {sfxEnabled ? 'ON' : 'OFF'}
                        </button>
                    </div>
                    <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={sfxVolume}
                        onChange={(e) => {
                            setSfxVolume(e.target.value);
                            window.soundManager.setSFXVolume(e.target.value / 100);
                        }}
                        style={{width: '100%'}}
                    />
                </div>
                
                <button 
                    className="btn btn-primary"
                    onClick={() => {
                        window.soundManager.play('click');
                        onClose();
                    }}
                    style={{width: '100%'}}
                >
                    Close Settings
                </button>
            </div>
        </div>
    );
}

window.SettingsPanel = SettingsPanel;
