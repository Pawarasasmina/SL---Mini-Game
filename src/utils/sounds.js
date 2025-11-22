/**
 * Sound utility functions using Web Audio API
 * Generates retro game sounds programmatically
 */

class SoundManager {
  constructor() {
    this.audioContext = null;
    this.enabled = true;
  }

  /**
   * Initialize audio context (must be called after user interaction)
   */
  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  /**
   * Set sound enabled/disabled
   */
  setEnabled(enabled) {
    this.enabled = enabled;
  }

  /**
   * Play a beep sound
   * @param {number} frequency - Frequency in Hz
   * @param {number} duration - Duration in seconds
   * @param {string} type - Oscillator type ('sine', 'square', 'sawtooth', 'triangle')
   */
  playBeep(frequency = 440, duration = 0.1, type = 'square') {
    if (!this.enabled || !this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  /**
   * Play jump sound (rising pitch)
   */
  jump() {
    if (!this.enabled || !this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(600, this.audioContext.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.1);
  }

  /**
   * Play eat/collect sound
   */
  collect() {
    this.playBeep(800, 0.1, 'sine');
  }

  /**
   * Play game over sound (descending pitch)
   */
  gameOver() {
    if (!this.enabled || !this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.5);

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.5);
  }

  /**
   * Play success sound
   */
  success() {
    if (!this.enabled || !this.audioContext) return;

    [523, 659, 784].forEach((freq, index) => {
      setTimeout(() => this.playBeep(freq, 0.15, 'sine'), index * 100);
    });
  }

  /**
   * Play click sound
   */
  click() {
    this.playBeep(600, 0.05, 'square');
  }

  /**
   * Play match sound (for memory game)
   */
  match() {
    this.playBeep(880, 0.15, 'triangle');
  }

  /**
   * Play error/wrong sound
   */
  error() {
    this.playBeep(200, 0.2, 'sawtooth');
  }
}

// Export singleton instance
const soundManager = new SoundManager();
export default soundManager;
