// Professional Sound Manager
class SoundManager {
    constructor() {
        this.sounds = {};
        this.musicVolume = 0.3;
        this.sfxVolume = 0.5;
        this.musicEnabled = true;
        this.sfxEnabled = true;
        this.currentMusic = null;
        
        this.init();
    }
    
    init() {
        // Preload REAL sound files
        this.loadSound('click', 'sounds/click.wav');
        this.loadSound('move', 'sounds/move.wav');
        this.loadSound('win', 'sounds/win.wav');
        this.loadSound('lose', 'sounds/lose.wav');
        this.loadSound('wrong', 'sounds/wrong.wav');
        this.loadSound('powerup', 'sounds/powerup.wav');
        
        console.log('🔊 Sound Manager initialized with real audio files');
    }
    
    loadSound(name, src) {
        const audio = new Audio(src);
        audio.volume = this.sfxVolume;
        audio.preload = 'auto';
        
        audio.addEventListener('canplaythrough', () => {
            console.log(`✅ Sound loaded: ${name}`);
        });
        
        audio.addEventListener('error', (e) => {
            console.warn(`⚠️ Failed to load sound: ${name}`);
        });
        
        this.sounds[name] = audio;
    }
    
    play(soundName) {
        if (!this.sfxEnabled) return;
        
        const sound = this.sounds[soundName];
        if (sound) {
            sound.currentTime = 0;
            sound.volume = this.sfxVolume;
            sound.play().catch(() => {});
        }
    }
    
    playMusic(src) {
        if (!this.musicEnabled) return;
        
        if (this.currentMusic) {
            this.currentMusic.pause();
        }
        
        const music = document.getElementById('bgMusic');
        if (music) {
            music.volume = this.musicVolume;
            music.play().catch(() => {});
            this.currentMusic = music;
        }
    }
    
    stopMusic() {
        if (this.currentMusic) {
            this.currentMusic.pause();
            this.currentMusic.currentTime = 0;
        }
    }
    
    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        if (!this.musicEnabled && this.currentMusic) {
            this.currentMusic.pause();
        } else if (this.musicEnabled && this.currentMusic) {
            this.currentMusic.play().catch(() => {});
        }
        return this.musicEnabled;
    }
    
    toggleSFX() {
        this.sfxEnabled = !this.sfxEnabled;
        return this.sfxEnabled;
    }
    
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.currentMusic) {
            this.currentMusic.volume = this.musicVolume;
        }
    }
    
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
    }
}

// Global instance
window.soundManager = new SoundManager();
