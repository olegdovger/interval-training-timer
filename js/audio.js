/**
 * @class AudioManager
 * @description Manages deep industrial sound effects and cinematic gong for the training timer.
 */
class AudioManager {
  constructor() {
    this.audioContext = null;
    this.soundsEnabled = true;
    this.masterGain = null;
  }
  /**
   * Initializes the AudioContext and master gain node.
   */
  init() {
    if (!this.audioContext) {
      this.audioContext = new (
        window.AudioContext || window.webkitAudioContext
      )();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.7;
      this.masterGain.connect(this.audioContext.destination);
    }
    if (this.audioContext.state === "suspended") {
      this.audioContext.resume();
    }
  }
  /**
   * Toggles sound playback.
   * @param {boolean} enabled
   */
  setEnabled(enabled) {
    this.soundsEnabled = enabled;
  }
  /**
   * Plays a heavy industrial metal strike.
   * @param {number} freq Base frequency of the strike.
   * @param {number} duration Sound duration in seconds.
   * @param {number} impact Intensity of the attack transient.
   */
  playStrike(freq = 150, duration = 0.3, impact = 1.0) {
    if (!this.soundsEnabled) return;
    this.init();
    const now = this.audioContext.currentTime;
    // Main Body (Deep punch)
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.8, now + duration);
    gain.gain.setValueAtTime(impact, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    // Metallic Clang (Inharmonic overtones)
    const clang = this.audioContext.createOscillator();
    const clangGain = this.audioContext.createGain();
    clang.type = "sawtooth";
    clang.frequency.setValueAtTime(freq * 2.71, now); // Metallic ratio
    clangGain.gain.setValueAtTime(impact * 0.3, now);
    clangGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    clang.connect(clangGain);
    clangGain.connect(this.masterGain);
    osc.start(now);
    clang.start(now);
    osc.stop(now + duration);
    clang.stop(now + duration);
  }
  /**
   * Plays a massive cinematic Gong sound.
   */
  playGong() {
    if (!this.soundsEnabled) return;
    this.init();
    const now = this.audioContext.currentTime;
    const duration = 2.5;
    // 1. Fundamental Deep Note
    const baseOsc = this.audioContext.createOscillator();
    const baseGain = this.audioContext.createGain();
    baseOsc.type = "sine";
    baseOsc.frequency.setValueAtTime(60, now);
    baseGain.gain.setValueAtTime(0.8, now);
    baseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    baseOsc.connect(baseGain);
    baseGain.connect(this.masterGain);
    // 2. Shimmering Highs (The Metal Vibration)
    const freqs = [142, 233, 311, 405];
    freqs.forEach((f) => {
      const osc = this.audioContext.createOscillator();
      const g = this.audioContext.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 1.02, now + duration);
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration);
    });
    baseOsc.start(now);
    baseOsc.stop(now + duration);
  }
  playCountdownBeep(countNumber) {
    // Solid rhythmic strikes
    const freq = 120 + countNumber * 20;
    this.playStrike(freq, 0.25, 1.0);
  }
  playTenSecondWarning() {
    this.playStrike(250, 0.15, 0.8);
    setTimeout(() => this.playStrike(200, 0.15, 0.8), 100);
  }
  playFinalCountdown() {
    this.playStrike(180, 0.2, 1.2);
  }
  playPhaseComplete() {
    // Heavy slam
    this.playStrike(100, 0.8, 1.5);
  }
  playStart() {
    this.playStrike(220, 0.3, 1.0);
  }
  playPause() {
    this.playStrike(180, 0.15, 0.6);
  }
  playStop() {
    this.playStrike(80, 0.5, 1.0);
  }
  playPhaseChange(isWork) {
    this.playStrike(isWork ? 200 : 140, 0.4, 1.0);
  }
  /**
   * Final completion sound: The Gong.
   */
  playComplete() {
    this.playGong();
  }
  // Compatibility methods
  playShortBeep() {
    this.playStrike(200, 0.1, 0.8);
  }
  playLongBeep() {
    this.playStrike(100, 0.6, 1.2);
  }
  playCountdown() {
    this.playFinalCountdown();
  }
  playBeep() {
    this.playStrike(150, 0.2, 1.0);
  }
}
const audioManager = new AudioManager();

// iOS/Safari: unlock AudioContext on first user interaction
(function unlockAudio() {
  const unlock = () => {
    audioManager.init();
    // Play a silent buffer to fully unlock on iOS
    if (audioManager.audioContext) {
      const buf = audioManager.audioContext.createBuffer(1, 1, 22050);
      const src = audioManager.audioContext.createBufferSource();
      src.buffer = buf;
      src.connect(audioManager.audioContext.destination);
      src.start(0);
    }
    document.removeEventListener("touchstart", unlock, true);
    document.removeEventListener("touchend", unlock, true);
    document.removeEventListener("click", unlock, true);
  };
  document.addEventListener("touchstart", unlock, true);
  document.addEventListener("touchend", unlock, true);
  document.addEventListener("click", unlock, true);
})();
