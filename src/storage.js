import { CONFIG } from './config.js';

const STORAGE_KEY = 'dojo_chop_profile_v1';

function generateGuestId() {
  const randNum = Math.floor(1000 + Math.random() * 9000);
  return {
    id: 'guest_' + Date.now().toString(36) + '_' + randNum,
    username: 'Ronin_' + randNum
  };
}

const DEFAULT_PROFILE = {
  version: 1,
  playerId: null,
  username: null,
  coins: 300, // Generous starter bonus for character testing!
  highScore: 0,
  highestCombo: 0,
  totalChops: 0,
  totalCoinsCollected: 0,
  runsPlayed: 0,
  equippedSkin: 'crimson_shinobi',
  equippedMap: 'shrine',
  unlockedSkins: ['crimson_shinobi', 'frost_kunoichi'],
  unlockedMaps: ['shrine'],
  achievements: {},
  settings: {
    sound: true,
    bgmVolume: 0.5,
    sfxVolume: 0.8,
    vibration: true
  },
  cloud: {
    enabled: true,
    provider: 'firebase', // 'firebase' | 'supabase'
    url: '',
    apiKey: ''
  },
  lastSaved: Date.now()
};

export class StorageService {
  constructor() {
    this.profile = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const guest = generateGuestId();
        const initial = { ...DEFAULT_PROFILE, playerId: guest.id, username: guest.username };
        this.save(initial);
        return initial;
      }
      const data = JSON.parse(raw);
      // Migrate defaults if needed
      const unlockedSkins = Array.isArray(data.unlockedSkins) ? data.unlockedSkins : ['crimson_shinobi', 'ronin'];
      if (!unlockedSkins.includes('crimson_shinobi')) {
        unlockedSkins.unshift('crimson_shinobi');
      }
      
      // Auto-equip the new Crimson Shinobi
      if (!data.equippedSkin || data.equippedSkin === 'ronin') {
        data.equippedSkin = 'crimson_shinobi';
      }

      const result = {
        ...DEFAULT_PROFILE,
        ...data,
        settings: { ...DEFAULT_PROFILE.settings, ...(data.settings || {}) },
        unlockedSkins,
        unlockedMaps: Array.isArray(data.unlockedMaps) ? data.unlockedMaps : ['shrine'],
        achievements: data.achievements || {}
      };
      
      // Persist migration immediately
      this.save(result);
      return result;
    } catch (e) {
      console.warn('Error reading storage, using fallback:', e);
      return { ...DEFAULT_PROFILE, ...generateGuestId() };
    }
  }

  save(data = this.profile) {
    try {
      data.lastSaved = Date.now();
      this.profile = data;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      this.onProfileChange(data);
    } catch (e) {
      console.error('Failed to save profile to localStorage:', e);
    }
  }

  onProfileChange(profile) {
    // Dispatch custom event for UI updates
    window.dispatchEvent(new CustomEvent('dojo_profile_updated', { detail: profile }));
  }

  setUsername(name) {
    if (!name || !name.trim()) return;
    this.profile.username = name.trim().slice(0, 16);
    this.save();
  }

  addCoins(amount) {
    this.profile.coins = Math.max(0, (this.profile.coins || 0) + amount);
    if (amount > 0) {
      this.profile.totalCoinsCollected = (this.profile.totalCoinsCollected || 0) + amount;
    }
    this.save();
    return this.profile.coins;
  }

  spendCoins(amount) {
    if (this.profile.coins < amount) return false;
    this.profile.coins -= amount;
    this.save();
    return true;
  }

  recordRun(runStats) {
    this.profile.runsPlayed = (this.profile.runsPlayed || 0) + 1;
    this.profile.totalChops = (this.profile.totalChops || 0) + (runStats.chops || 0);
    
    if (runStats.score > this.profile.highScore) {
      this.profile.highScore = runStats.score;
    }
    if (runStats.maxCombo > this.profile.highestCombo) {
      this.profile.highestCombo = runStats.maxCombo;
    }
    if (runStats.coinsCollected > 0) {
      this.addCoins(runStats.coinsCollected);
    } else {
      this.save();
    }
    return this.profile;
  }

  isSkinUnlocked(skinId) {
    return this.profile.unlockedSkins.includes(skinId);
  }

  unlockSkin(skinId) {
    if (!this.profile.unlockedSkins.includes(skinId)) {
      this.profile.unlockedSkins.push(skinId);
      this.save();
    }
  }

  equipSkin(skinId) {
    if (this.isSkinUnlocked(skinId)) {
      this.profile.equippedSkin = skinId;
      this.save();
      return true;
    }
    return false;
  }

  isMapUnlocked(mapId) {
    return this.profile.unlockedMaps.includes(mapId);
  }

  unlockMap(mapId) {
    if (!this.profile.unlockedMaps.includes(mapId)) {
      this.profile.unlockedMaps.push(mapId);
      this.save();
    }
  }

  equipMap(mapId) {
    if (this.isMapUnlocked(mapId)) {
      this.profile.equippedMap = mapId;
      this.save();
      return true;
    }
    return false;
  }

  getAchievement(id) {
    return this.profile.achievements[id] || { unlocked: false, claimed: false };
  }

  unlockAchievement(id) {
    if (!this.profile.achievements[id]) {
      this.profile.achievements[id] = { unlocked: true, claimed: false, date: Date.now() };
      this.save();
      return true;
    }
    return false;
  }

  claimAchievementReward(id) {
    const ach = this.profile.achievements[id];
    if (ach && ach.unlocked && !ach.claimed) {
      const item = CONFIG.ACHIEVEMENTS.find(a => a.id === id);
      if (item && item.reward) {
        this.addCoins(item.reward);
        ach.claimed = true;
        this.save();
        return item.reward;
      }
    }
    return 0;
  }

  updateSettings(partial) {
    this.profile.settings = { ...this.profile.settings, ...partial };
    this.save();
  }

  getCloudConfig() {
    return this.profile.cloud || { enabled: true, provider: 'firebase', url: '', apiKey: '' };
  }

  saveCloudConfig(cfg) {
    this.profile.cloud = { ...this.getCloudConfig(), ...cfg };
    this.save();
    window.dispatchEvent(new CustomEvent('dojo_cloud_updated', { detail: this.profile.cloud }));
  }

  /**
   * Hook for future Cloud Database sync (Firebase / Supabase / REST API).
   * Call this when user logs in or syncs online.
   */
  async syncOnline(apiEndpoint, token) {
    try {
      if (!apiEndpoint) return null;
      const res = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(this.profile)
      });
      if (res.ok) {
        const cloudData = await res.json();
        return cloudData;
      }
    } catch (err) {
      console.warn('Online sync failed, working offline:', err);
    }
    return null;
  }
}

export const storage = new StorageService();
