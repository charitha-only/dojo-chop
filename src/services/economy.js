import { CONFIG } from '../config.js';
import { storage } from '../storage.js';
import { audio } from '../audio.js';

export class EconomyService {
  buySkin(skinId) {
    const skin = CONFIG.SKINS.find(s => s.id === skinId);
    if (!skin) return { success: false, reason: 'Skin not found' };

    if (storage.isSkinUnlocked(skinId)) {
      storage.equipSkin(skinId);
      audio.playClick();
      return { success: true, equipped: true, skin };
    }

    if (storage.profile.coins < skin.price) {
      return { success: false, reason: `Need ${skin.price - storage.profile.coins} more coins!` };
    }

    storage.spendCoins(skin.price);
    storage.unlockSkin(skinId);
    storage.equipSkin(skinId);
    audio.playReward();
    return { success: true, bought: true, skin };
  }

  buyMap(mapId) {
    const map = CONFIG.MAPS.find(m => m.id === mapId);
    if (!map) return { success: false, reason: 'Map not found' };

    if (storage.isMapUnlocked(mapId)) {
      storage.equipMap(mapId);
      audio.playClick();
      return { success: true, equipped: true, map };
    }

    if (storage.profile.coins < map.price) {
      return { success: false, reason: `Need ${map.price - storage.profile.coins} more coins!` };
    }

    storage.spendCoins(map.price);
    storage.unlockMap(mapId);
    storage.equipMap(mapId);
    audio.playReward();
    return { success: true, bought: true, map };
  }

  purchaseCoinPack(packId) {
    const pack = CONFIG.COIN_PACKS.find(p => p.id === packId);
    if (!pack) return { success: false };

    // Future hook: Google Play In-App Billing / Stripe integration
    // For now, simulate successful purchase or sandbox test
    storage.addCoins(pack.coins);
    audio.playReward();
    return { success: true, coinsAdded: pack.coins, pack };
  }
}

export const economy = new EconomyService();
