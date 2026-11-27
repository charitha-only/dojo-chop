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
  }
};
