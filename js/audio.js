class AudioManager {
    constructor() {
        this.audioContext = null;
        this.soundsEnabled = true;
        this.masterGain = null;
    }

    init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.gain.value = 0.3;
            this.masterGain.connect(this.audioContext.destination);
        }
        
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    setEnabled(enabled) {
        this.soundsEnabled = enabled;
    }

    playBeep(frequency = 800, duration = 0.2, type = 'sine') {
        if (!this.soundsEnabled) return;
        this.init();

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playCountdown(isStart = true) {
        if (!this.soundsEnabled) return;
        this.init();

        const baseFreq = isStart ? 600 : 400;
        const timing = [0, 0.3, 0.6];
        
        timing.forEach((delay, index) => {
            setTimeout(() => {
                const freq = baseFreq + (index * 100);
                this.playBeep(freq, 0.15, 'square');
            }, delay * 1000);
        });
    }

    playStart() {
        if (!this.soundsEnabled) return;
        this.init();
        this.playBeep(880, 0.3, 'sine');
    }

    playPause() {
        if (!this.soundsEnabled) return;
        this.init();
        this.playBeep(440, 0.15, 'sine');
    }

    playStop() {
        if (!this.soundsEnabled) return;
        this.init();
        this.playBeep(220, 0.4, 'sawtooth');
    }

    playPhaseChange(isWork) {
        if (!this.soundsEnabled) return;
        this.init();
        const freq = isWork ? 660 : 440;
        this.playBeep(freq, 0.25, 'triangle');
    }

    playComplete() {
        if (!this.soundsEnabled) return;
        this.init();
        
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, index) => {
            setTimeout(() => {
                this.playBeep(freq, 0.2, 'sine');
            }, index * 150);
        });
    }
}

const audioManager = new AudioManager();
