import { CONFIG } from '../config.js';
import { storage } from '../storage.js';
import { audio } from '../audio.js';

export class AchievementService {
  constructor() {
    this.listeners = [];
  }

  onUnlocked(callback) {
    this.listeners.push(callback);
  }

  notify(achievement) {
    audio.playReward();
    this.listeners.forEach(fn => fn(achievement));
  }

  checkAchievements(runStats = {}) {
    const newlyUnlocked = [];
    CONFIG.ACHIEVEMENTS.forEach(ach => {
      const state = storage.getAchievement(ach.id);
      if (!state.unlocked) {
        if (ach.check(storage.profile, runStats)) {
          storage.unlockAchievement(ach.id);
          newlyUnlocked.push(ach);
          this.notify(ach);
        }
      }
    });
    return newlyUnlocked;
  }

  claim(achievementId) {
    const reward = storage.claimAchievementReward(achievementId);
    if (reward > 0) {
      audio.playReward();
    }
    return reward;
  }
}

export const achievements = new AchievementService();
