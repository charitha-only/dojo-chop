import { storage } from './storage.js';

export const Haptics = {
  vibrate(pattern) {
    if (!storage.profile.settings.vibration) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch (e) {
        // Ignored if device does not support or user hasn't interacted
      }
    }
  },

  chop() {
    this.vibrate(12); // Short crisp snap
  },

  coin() {
    this.vibrate([10, 30, 20]); // Double joyful buzz
  },

  combo() {
    this.vibrate([20, 20, 30]); // Energetic pulse
  },

  frenzy() {
    this.vibrate([30, 20, 30, 20, 50]); // Intense power surge
  },

  defeat() {
    this.vibrate([80, 50, 150]); // Heavy defeat thud
  },

  explosion() {
    this.vibrate([40, 30, 80, 40, 140]); // Violent blast rumble
  },

  timeBoost() {
    this.vibrate([15, 20, 30]); // Refresh pulse
  },

  magnet() {
    this.vibrate([25, 20, 25, 20, 35]); // Electric pulse
  },

  levelUp() {
    this.vibrate([50, 30, 50, 30, 100]); // Grand fanfare vibration
  },

  kick() {
    this.vibrate([25, 20, 35]); // Sharp kick strike pulse
  },

  dodge() {
    this.vibrate([15, 15, 20]); // Swift evasive dash
  },

  katanaSlash() {
    this.vibrate([30, 20, 40, 20, 50, 20, 80]); // Violent rapid multi-strike rumble
  }
};
