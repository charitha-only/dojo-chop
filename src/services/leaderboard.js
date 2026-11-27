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
    this.apiEndpoint = null; // Can be set to custom backend / Firebase URL
  }

  /**
   * Returns ranks sorted by category: 'score', 'coins', or 'combo'
   */
  async getRanks(category = 'score') {
    // If backend configured, query it
    if (this.apiEndpoint) {
      try {
        const res = await fetch(`${this.apiEndpoint}/leaderboard?cat=${category}`);
        if (res.ok) {
          return await res.json();
        }
      } catch (err) {
        console.warn('Leaderboard API fetch failed, falling back to local simulation:', err);
      }
    }

    // Dynamic local simulation incorporating current user
    const userEntry = {
      username: storage.profile.username || 'You',
      score: storage.profile.highScore || 0,
      coins: storage.profile.totalCoinsCollected || 0,
      combo: storage.profile.highestCombo || 0,
      badge: this.calculateBadge(storage.profile.highScore),
      country: '👑',
      isCurrentPlayer: true
    };

    let list = [...BASE_LEADERBOARD];
    // Filter out if user already exists
    list = list.filter(e => e.username !== userEntry.username);
    list.push(userEntry);

    if (category === 'score') {
      list.sort((a, b) => b.score - a.score);
    } else if (category === 'coins') {
      list.sort((a, b) => b.coins - a.coins);
    } else if (category === 'combo') {
      list.sort((a, b) => b.combo - a.combo);
    }

    // Attach rank positions
    return list.map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));
  }

  calculateBadge(score) {
    if (score >= 3500) return 'Legend';
    if (score >= 2500) return 'Grandmaster';
    if (score >= 1800) return 'Master';
    if (score >= 1200) return 'Elite';
    if (score >= 700) return 'Adept';
    return 'Novice';
  }

  async submitScore(score, chops, maxCombo) {
    if (!this.apiEndpoint) return;
    try {
      await fetch(`${this.apiEndpoint}/leaderboard/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: storage.profile.playerId,
          username: storage.profile.username,
          score,
          chops,
          maxCombo,
          date: Date.now()
        })
      });
    } catch (e) {
      console.warn('Score submission error:', e);
    }
  }
}

export const leaderboard = new LeaderboardService();
