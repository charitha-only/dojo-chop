import { storage } from '../storage.js';

// Pre-seeded realistic samurai leaderboard base with dynamic player insertion
const BASE_LEADERBOARD = [
  { username: 'Miyamoto_K', score: 3840, coins: 1420, combo: 84, badge: 'Legend', country: '🇯🇵' },
  { username: 'Hattori_Ghost', score: 3210, coins: 1290, combo: 76, badge: 'Grandmaster', country: '⚔️' },
  { username: 'SakuraBlade', score: 2750, coins: 980, combo: 65, badge: 'Master', country: '🌸' },
  { username: 'DragonRonin', score: 2310, coins: 850, combo: 58, badge: 'Elite', country: '🐉' },
  { username: 'ShadowLotus', score: 1890, coins: 640, combo: 49, badge: 'Expert', country: '🌙' },
  { username: 'Kenshin_07', score: 1540, coins: 510, combo: 42, badge: 'Veteran', country: '⚡' },
  { username: 'TanakaSan', score: 1220, coins: 430, combo: 35, badge: 'Adept', country: '🎋' },
  { username: 'RedNinja', score: 980, coins: 310, combo: 28, badge: 'Fighter', country: '🥷' },
  { username: 'BambooCutter', score: 720, coins: 220, combo: 22, badge: 'Novice', country: '🪵' },
  { username: 'ZenSeeker', score: 450, coins: 140, combo: 15, badge: 'Trainee', country: '🧘' }
];

export class LeaderboardService {
  constructor() {
    this.isOnline = false;
    this.lastSync = null;
    this.cachedCloudRanks = null;
    this.lastCacheTime = 0;
  }

  getCloudConfig() {
    return storage.getCloudConfig();
  }

  cleanFirebaseUrl(url) {
    if (!url) return '';
    let u = url.trim().replace(/\/+$/, '');
    if (!u.startsWith('http://') && !u.startsWith('https://')) {
      u = 'https://' + u;
    }
    return u;
  }

  cleanSupabaseUrl(url) {
    if (!url) return '';
    let u = url.trim().replace(/\/+$/, '');
    if (!u.startsWith('http://') && !u.startsWith('https://')) {
      u = 'https://' + u;
    }
    return u;
  }

  /**
   * Test connection to configured Cloud Database
   */
  async testConnection(cfg) {
    const provider = cfg?.provider || 'firebase';
    const rawUrl = cfg?.url || '';
    const key = cfg?.apiKey || '';

    if (!rawUrl.trim()) {
      return { success: false, message: 'Please enter a valid Database URL.' };
    }

    try {
      if (provider === 'firebase') {
        const clean = this.cleanFirebaseUrl(rawUrl);
        // Ping Firebase RTDB root or leaderboard node
        const res = await fetch(`${clean}/leaderboard.json?shallow=true`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });
        if (res.ok) {
          return { success: true, message: '🟢 Connected successfully to Firebase Realtime Database!' };
        } else {
          return { success: false, message: `Firebase returned HTTP ${res.status}. Please check database read/write rules.` };
        }
      } else if (provider === 'supabase') {
        const clean = this.cleanSupabaseUrl(rawUrl);
        const res = await fetch(`${clean}/rest/v1/leaderboard?select=count`, {
          method: 'GET',
          headers: {
            'apikey': key,
            'Authorization': `Bearer ${key}`
          }
        });
        if (res.ok) {
          return { success: true, message: '🟢 Connected successfully to Supabase leaderboard table!' };
        } else {
          return { success: false, message: `Supabase returned HTTP ${res.status}. Check API Key and "leaderboard" table.` };
        }
      }
    } catch (err) {
      return { success: false, message: `Connection failed: ${err.message || 'Network error'}` };
    }

    return { success: false, message: 'Unknown provider selected.' };
  }

  /**
   * Returns ranks sorted by category: 'score', 'coins', or 'combo'
   */
  async getRanks(category = 'score') {
    const cfg = this.getCloudConfig();

    if (cfg && cfg.enabled && cfg.url && cfg.url.trim()) {
      try {
        const ranks = await this.fetchFromCloud(cfg, category);
        if (ranks && ranks.length > 0) {
          this.isOnline = true;
          this.lastSync = Date.now();
          return ranks;
        }
      } catch (err) {
        console.warn('Cloud leaderboard fetch failed, falling back to local simulation:', err);
        this.isOnline = false;
      }
    } else {
      this.isOnline = false;
    }

    return this.getLocalSimulationRanks(category);
  }

  /**
   * Fetch from Cloud Database (Firebase / Supabase)
   */
  async fetchFromCloud(cfg, category) {
    const provider = cfg.provider || 'firebase';

    if (provider === 'firebase') {
      const clean = this.cleanFirebaseUrl(cfg.url);
      const res = await fetch(`${clean}/leaderboard.json`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data) return [];

      let list = [];
      if (typeof data === 'object') {
        Object.keys(data).forEach(k => {
          if (data[k] && typeof data[k] === 'object') {
            list.push({
              ...data[k],
              isCurrentPlayer: data[k].playerId === storage.profile.playerId
            });
          }
        });
      }

      // Ensure current player is represented
      this.ensureCurrentPlayerInList(list);

      // Sort by chosen metric
      list.sort((a, b) => (b[category] || 0) - (a[category] || 0));

      return list.map((item, idx) => ({
        ...item,
        rank: idx + 1
      }));
    } else if (provider === 'supabase') {
      const clean = this.cleanSupabaseUrl(cfg.url);
      const res = await fetch(`${clean}/rest/v1/leaderboard?select=*&order=${category}.desc&limit=50`, {
        method: 'GET',
        headers: {
          'apikey': cfg.apiKey,
          'Authorization': `Bearer ${cfg.apiKey}`
        }
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      let list = (data || []).map(item => ({
        ...item,
        isCurrentPlayer: item.player_id === storage.profile.playerId || item.playerId === storage.profile.playerId
      }));

      this.ensureCurrentPlayerInList(list);
      list.sort((a, b) => (b[category] || 0) - (a[category] || 0));

      return list.map((item, idx) => ({
        ...item,
        rank: idx + 1
      }));
    }

    return [];
  }

  ensureCurrentPlayerInList(list) {
    const hasPlayer = list.some(item => item.isCurrentPlayer);
    if (!hasPlayer) {
      list.push({
        playerId: storage.profile.playerId,
        username: storage.profile.username || 'You',
        score: storage.profile.highScore || 0,
        coins: storage.profile.totalCoinsCollected || 0,
        combo: storage.profile.highestCombo || 0,
        badge: this.calculateBadge(storage.profile.highScore),
        country: '👑',
        isCurrentPlayer: true
      });
    }
  }

  /**
   * Local Simulation Fallback with real user score
   */
  getLocalSimulationRanks(category) {
    const userEntry = {
      playerId: storage.profile.playerId,
      username: storage.profile.username || 'You',
      score: storage.profile.highScore || 0,
      coins: storage.profile.totalCoinsCollected || 0,
      combo: storage.profile.highestCombo || 0,
      badge: this.calculateBadge(storage.profile.highScore),
      country: '👑',
      isCurrentPlayer: true
    };

    let list = [...BASE_LEADERBOARD];
    list = list.filter(e => e.username !== userEntry.username);
    list.push(userEntry);

    if (category === 'score') {
      list.sort((a, b) => b.score - a.score);
    } else if (category === 'coins') {
      list.sort((a, b) => b.coins - a.coins);
    } else if (category === 'combo') {
      list.sort((a, b) => b.combo - a.combo);
    }

    return list.map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));
  }

  calculateBadge(score) {
    if (score >= 6000) return 'God Shinobi';
    if (score >= 3500) return 'Legend';
    if (score >= 2500) return 'Grandmaster';
    if (score >= 1800) return 'Master';
    if (score >= 1200) return 'Elite';
    if (score >= 700) return 'Adept';
    return 'Novice';
  }

  /**
   * Submit Score to Cloud Database asynchronously
   */
  async submitScore(score, chops, maxCombo) {
    const cfg = this.getCloudConfig();
    if (!cfg || !cfg.enabled || !cfg.url || !cfg.url.trim()) return;

    const payload = {
      playerId: storage.profile.playerId,
      username: storage.profile.username || 'Shinobi',
      score: Math.max(score, storage.profile.highScore || 0),
      coins: storage.profile.totalCoinsCollected || 0,
      combo: Math.max(maxCombo, storage.profile.highestCombo || 0),
      chops: Math.max(chops, storage.profile.totalChops || 0),
      badge: this.calculateBadge(Math.max(score, storage.profile.highScore || 0)),
      country: '🥷',
      updatedAt: Date.now()
    };

    try {
      if (cfg.provider === 'firebase') {
        const clean = this.cleanFirebaseUrl(cfg.url);
        await fetch(`${clean}/leaderboard/${storage.profile.playerId}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        this.isOnline = true;
      } else if (cfg.provider === 'supabase') {
        const clean = this.cleanSupabaseUrl(cfg.url);
        await fetch(`${clean}/rest/v1/leaderboard`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': cfg.apiKey,
            'Authorization': `Bearer ${cfg.apiKey}`,
            'Prefer': 'resolution=merge-duplicates'
          },
          body: JSON.stringify({
            player_id: payload.playerId,
            username: payload.username,
            score: payload.score,
            coins: payload.coins,
            combo: payload.combo,
            chops: payload.chops,
            badge: payload.badge,
            country: payload.country,
            updated_at: new Date().toISOString()
          })
        });
        this.isOnline = true;
      }
    } catch (e) {
      console.warn('Score cloud submission error:', e);
      this.isOnline = false;
    }
  }
}

export const leaderboard = new LeaderboardService();
