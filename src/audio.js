import { storage } from './storage.js';

export class AudioManager {
  constructor() {
    this.AC = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.noiseBuf = null;
    this.nextNoteTime = 0;
    this.step = 0;
    this.timer = null;
    
    // Japanese Insen pentatonic scale: D, Eb, G, A, C, D
    this.NOTES = [293.66, 311.13, 392.00, 440.00, 523.25, 587.33, 622.25];
    this.PAT = [0, -1, 2, 3, -1, 4, 3, -1, 5, 4, 2, -1, 3, 2, 0, -1];
  }

  init() {
    if (this.AC) {
      if (this.AC.state === 'suspended') {
        this.AC.resume();
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.AC = new AudioCtx();

      this.masterGain = this.AC.createGain();
      this.bgmGain = this.AC.createGain();
      this.sfxGain = this.AC.createGain();

      this.bgmGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.AC.destination);

      this.applySettings();

      // White noise buffer for chop / swoosh effects
      const bufferSize = this.AC.sampleRate * 0.25;
      this.noiseBuf = this.AC.createBuffer(1, bufferSize, this.AC.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      this.nextNoteTime = this.AC.currentTime + 0.1;
      if (!this.timer) {
        this.timer = setInterval(() => this.sched(), 90);
      }
    } catch (e) {
      console.warn('Web Audio not supported or blocked:', e);
    }
  }

  applySettings() {
    if (!this.AC || !this.masterGain) return;
    const { sound, bgmVolume, sfxVolume } = storage.profile.settings;
    this.masterGain.gain.value = sound ? 1 : 0;
    this.bgmGain.gain.value = bgmVolume ?? 0.5;
    this.sfxGain.gain.value = sfxVolume ?? 0.8;
  }

  sched() {
    if (!this.AC || this.AC.state !== 'running') return;
    const isPlaying = window.__GAME_STATE__ === 'play';
    while (this.nextNoteTime < this.AC.currentTime + 0.35) {
      if (isPlaying) {
        const noteIdx = this.PAT[this.step % 16];
        if (noteIdx >= 0) {
          const freq = this.NOTES[noteIdx % this.NOTES.length] * (Math.floor(this.step / 16) % 2 ? 0.5 : 1);
          this.tone('triangle', freq, 0, 0.45, 0.18, this.nextNoteTime, this.bgmGain);
        }
        // Taiko drum beat
        if (this.step % 8 === 0) {
          this.tone('sine', 140, 38, 0.25, 0.5, this.nextNoteTime, this.bgmGain);
        } else if (this.step % 8 === 4) {
          this.tone('sine', 105, 36, 0.18, 0.3, this.nextNoteTime, this.bgmGain);
        }
      }
      this.nextNoteTime += 0.2;
      this.step++;
    }
  }

  tone(type, f1, f2, dur, vol, when, bus = this.sfxGain) {
    if (!this.AC) return;
    try {
      const osc = this.AC.createOscillator();
      const gain = this.AC.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, when);
      if (f2) osc.frequency.exponentialRampToValueAtTime(f2, when + dur);
      gain.gain.setValueAtTime(vol, when);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(when);
      osc.stop(when + dur + 0.02);
    } catch (e) {}
  }

  noise(dur, freq, vol, when, bus = this.sfxGain) {
    if (!this.AC || !this.noiseBuf) return;
    try {
      const src = this.AC.createBufferSource();
      const filter = this.AC.createBiquadFilter();
      const gain = this.AC.createGain();
      src.buffer = this.noiseBuf;
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      gain.gain.setValueAtTime(vol, when);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      src.start(when);
      src.stop(when + dur);
    } catch (e) {}
  }

  playChop(combo = 0) {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    // Heavy martial arts fist punch impact: wood snap crack + deep punch thump
    this.noise(0.07, 950 + Math.min(combo, 60) * 15, 0.9, t);
    this.tone('triangle', 240, 50, 0.1, 0.8, t); // Hard fist impact
    this.tone('sine', 160 + Math.min(combo, 40) * 4, 38, 0.14, 0.75, t); // Body resonance
  }

  playCoin() {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    this.tone('square', 880, 0, 0.1, 0.2, t);
    this.tone('square', 1320, 0, 0.16, 0.22, t + 0.07);
    this.tone('sine', 1760, 0, 0.22, 0.15, t + 0.13);
  }

  playComboChime(combo) {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    const pitch = 440 * Math.pow(2, (combo % 12) / 12);
    this.tone('sine', pitch, 0, 0.18, 0.3, t);
  }

  playFuryActivate() {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    this.tone('sawtooth', 220, 880, 0.4, 0.35, t);
    this.noise(0.35, 1200, 0.6, t);
  }

  playSwordUnsheath() {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    // Metallic friction draw + high steel chime
    this.noise(0.18, 3400, 0.5, t);
    this.tone('sine', 880, 1760, 0.28, 0.55, t);
    this.tone('triangle', 1320, 2640, 0.35, 0.45, t + 0.05);
  }

  playSwordSlash() {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    // Razor sharp high velocity blade cut
    this.noise(0.14, 2900, 0.95, t);
    this.tone('sawtooth', 640, 80, 0.16, 0.7, t);
    this.tone('sine', 420, 50, 0.2, 0.75, t + 0.02);
  }

  playGameOver() {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    // Low gong + sad descending sweep
    this.tone('sawtooth', 260, 55, 0.7, 0.4, t);
    this.tone('sine', 130, 40, 0.8, 0.6, t);
    this.noise(0.3, 280, 0.7, t);
  }

  playClick() {
    this.init();
    if (!this.AC) return;
    this.tone('triangle', 600, 300, 0.05, 0.15, this.AC.currentTime);
  }

  playReward() {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.tone('triangle', f, 0, 0.25, 0.2, t + idx * 0.08);
    });
  }

  playExplosion() {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    this.noise(0.45, 260, 1.0, t);
    this.tone('sine', 130, 28, 0.5, 0.9, t);
    this.tone('sawtooth', 100, 22, 0.38, 0.7, t);
  }

  playTimeBoost() {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    this.tone('sine', 523, 1046, 0.22, 0.3, t);
    this.tone('triangle', 659, 1318, 0.28, 0.35, t + 0.05);
    this.tone('sine', 1046, 1568, 0.35, 0.25, t + 0.1);
  }

  playMagnet() {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    this.tone('sawtooth', 330, 660, 0.25, 0.22, t);
    this.tone('sine', 440, 880, 0.3, 0.28, t + 0.06);
    this.tone('triangle', 660, 1320, 0.35, 0.25, t + 0.12);
  }

  playKick() {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    // Swift ninja roundhouse kick: air whoosh + heavy low-end impact
    this.noise(0.12, 1450, 0.95, t);
    this.tone('sine', 340, 65, 0.22, 0.9, t);
    this.tone('triangle', 180, 42, 0.2, 0.85, t + 0.02);
  }

  playEvade() {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    // Shadow ninja dash / evade swoosh
    this.noise(0.18, 2200, 0.8, t);
    this.tone('sine', 600, 200, 0.15, 0.35, t);
  }

  playLevelUp() {
    this.init();
    if (!this.AC) return;
    const t = this.AC.currentTime;
    this.tone('sawtooth', 130, 45, 0.6, 0.5, t); // Low taiko roar
    [329.63, 392.00, 493.88, 587.33, 659.25, 987.77].forEach((f, idx) => {
      this.tone('triangle', f, 0, 0.4, 0.25, t + idx * 0.07);
    });
  }
}

export const audio = new AudioManager();
