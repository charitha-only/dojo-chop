import { CONFIG } from '../config.js';
import { storage } from '../storage.js';
import { economy } from '../services/economy.js';
import { leaderboard } from '../services/leaderboard.js';
import { achievements } from '../services/achievements.js';
import { audio } from '../audio.js';

export class UIManager {
  constructor(game) {
    this.game = game;
    this.activeModal = null;

    this.initDOMElements();
    this.bindEvents();
    this.updateHeaderStats();

    // Listen to profile updates
    window.addEventListener('dojo_profile_updated', () => {
      this.updateHeaderStats();
    });

    // Achievement toast handler
    achievements.onUnlocked((ach) => {
      this.showToast(`🎖️ Achievement Unlocked: ${ach.title}! (+${ach.reward} 🪙)`);
      this.updateHeaderStats();
    });
  }

  initDOMElements() {
    this.dom = {
      headerCoins: document.getElementById('header-coins'),
      headerUser: document.getElementById('header-user'),
      mainMenuOverlay: document.getElementById('main-menu-overlay'),
      gameOverModal: document.getElementById('game-over-modal'),
      shopModal: document.getElementById('shop-modal'),
      leaderboardModal: document.getElementById('leaderboard-modal'),
      achievementsModal: document.getElementById('achievements-modal'),
      settingsModal: document.getElementById('settings-modal'),
      toast: document.getElementById('toast-notification')
    };
  }

  updateHeaderStats() {
    if (this.dom.headerCoins) {
      this.dom.headerCoins.textContent = storage.profile.coins || 0;
    }
    if (this.dom.headerUser) {
      this.dom.headerUser.textContent = storage.profile.username || 'Ronin';
    }
  }

  showToast(message) {
    if (!this.dom.toast) return;
    this.dom.toast.textContent = message;
    this.dom.toast.classList.add('visible');
    setTimeout(() => {
      this.dom.toast.classList.remove('visible');
    }, 3200);
  }

  openModal(modalId) {
    audio.playClick();
    this.closeAllModals();
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      this.activeModal = modal;
    }
    if (modalId === 'shop-modal') this.renderShopContent();
    if (modalId === 'leaderboard-modal') this.renderLeaderboardContent('score');
    if (modalId === 'achievements-modal') this.renderAchievementsContent();
    if (modalId === 'settings-modal') this.renderSettingsContent();
  }

  closeAllModals() {
    audio.playClick();
    document.querySelectorAll('.game-modal').forEach(m => m.classList.remove('active'));
    this.activeModal = null;
  }

  bindEvents() {
    // Menu Buttons
    document.getElementById('btn-play')?.addEventListener('click', () => {
      this.dom.mainMenuOverlay.classList.add('hidden');
      this.game.reset();
    });

    document.getElementById('btn-shop')?.addEventListener('click', () => this.openModal('shop-modal'));
    document.getElementById('btn-leaderboard')?.addEventListener('click', () => this.openModal('leaderboard-modal'));
    document.getElementById('btn-badges')?.addEventListener('click', () => this.openModal('achievements-modal'));
    document.getElementById('btn-settings')?.addEventListener('click', () => this.openModal('settings-modal'));

    // Modal Close Buttons
    document.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', () => this.closeAllModals());
    });

    // Game Over Buttons
    document.getElementById('btn-retry')?.addEventListener('click', () => {
      this.dom.gameOverModal.classList.remove('active');
      this.game.reset();
    });

    document.getElementById('btn-gameover-menu')?.addEventListener('click', () => {
      this.dom.gameOverModal.classList.remove('active');
      this.dom.mainMenuOverlay.classList.remove('hidden');
      this.game.state = 'menu';
      window.__GAME_STATE__ = 'menu';
    });

    document.getElementById('btn-gameover-shop')?.addEventListener('click', () => {
      this.dom.gameOverModal.classList.remove('active');
      this.openModal('shop-modal');
    });

    // Quick audio mute toggle in top right
    document.getElementById('btn-quick-sound')?.addEventListener('click', () => {
      const current = storage.profile.settings.sound;
      storage.updateSettings({ sound: !current });
      audio.applySettings();
      const icon = document.getElementById('sound-icon');
      if (icon) icon.textContent = !current ? '🔊' : '🔇';
    });
  }

  showGameOver(runStats) {
    document.getElementById('go-score').textContent = runStats.score;
    document.getElementById('go-best').textContent = storage.profile.highScore;
    document.getElementById('go-chops').textContent = runStats.chops;
    document.getElementById('go-combo').textContent = runStats.maxCombo + 'x';
    document.getElementById('go-coins').textContent = '+' + runStats.coinsCollected + ' 🪙';
    this.dom.gameOverModal.classList.add('active');
  }

  renderShopContent(tab = 'skins') {
    const container = document.getElementById('shop-items-container');
    if (!container) return;

    let html = `
      <div class="shop-tabs">
        <button class="shop-tab-btn ${tab === 'skins' ? 'active' : ''}" data-tab="skins">🥋 Skins</button>
        <button class="shop-tab-btn ${tab === 'maps' ? 'active' : ''}" data-tab="maps">🏯 Maps</button>
        <button class="shop-tab-btn ${tab === 'coins' ? 'active' : ''}" data-tab="coins">🪙 Coin Store</button>
      </div>
      <div class="shop-grid">
    `;

    if (tab === 'skins') {
      CONFIG.SKINS.forEach(skin => {
        const isUnlocked = storage.isSkinUnlocked(skin.id);
        const isEquipped = storage.profile.equippedSkin === skin.id;

        html += `
          <div class="shop-card ${isEquipped ? 'equipped' : ''}">
            <div class="shop-card-avatar-wrap" style="border-color: ${skin.colors?.aura || 'var(--gold)'}">
              <img src="${skin.avatar || 'assets/avatars/crimson_shinobi.png'}" alt="${skin.name}" class="shop-card-avatar" onerror="this.src='assets/avatars/crimson_shinobi.png'">
            </div>
            <div class="shop-card-title">${skin.name}</div>
            <div class="element-pill" style="background: ${skin.colors?.aura ? skin.colors.aura + '28' : 'rgba(255,255,255,0.1)'}; color: ${skin.colors?.text || '#ffd23f'}; border: 1px solid ${skin.colors?.aura || '#ffd23f'}">
              ${skin.icon} ${skin.elementName || 'Martial'}
            </div>
            <div class="shop-card-desc">${skin.desc}</div>
            <div class="shop-card-action">
              ${isEquipped 
                ? '<button class="btn-equipped" disabled>EQUIPPED</button>'
                : (isUnlocked 
                    ? `<button class="btn-action btn-equip" data-skin="${skin.id}">EQUIP</button>`
                    : `<button class="btn-action btn-buy" data-skin="${skin.id}">🪙 ${skin.price}</button>`
                  )
              }
            </div>
          </div>
        `;
      });
    } else if (tab === 'maps') {
      CONFIG.MAPS.forEach(map => {
        const isUnlocked = storage.isMapUnlocked(map.id);
        const isEquipped = storage.profile.equippedMap === map.id;

        html += `
          <div class="shop-card ${isEquipped ? 'equipped' : ''}">
            <div class="shop-card-icon">🏯</div>
            <div class="shop-card-title">${map.name}</div>
            <div class="shop-card-desc">${map.desc}</div>
            <div class="shop-card-action">
              ${isEquipped 
                ? '<button class="btn-equipped" disabled>EQUIPPED</button>'
                : (isUnlocked 
                    ? `<button class="btn-action btn-equip-map" data-map="${map.id}">EQUIP</button>`
                    : `<button class="btn-action btn-buy-map" data-map="${map.id}">🪙 ${map.price}</button>`
                  )
              }
            </div>
          </div>
        `;
      });
    } else if (tab === 'coins') {
      CONFIG.COIN_PACKS.forEach(pack => {
        html += `
          <div class="shop-card">
            <div class="shop-card-icon">💰</div>
            <div class="shop-card-badge">${pack.badge}</div>
            <div class="shop-card-title">${pack.name}</div>
            <div class="shop-card-desc">+${pack.coins} Gold Coins</div>
            <div class="shop-card-action">
              <button class="btn-action btn-buy-pack" data-pack="${pack.id}">${pack.priceStr}</button>
            </div>
          </div>
        `;
      });
    }

    html += `</div>`;
    container.innerHTML = html;

    // Attach click listeners
    container.querySelectorAll('.shop-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => this.renderShopContent(e.target.dataset.tab));
    });

    container.querySelectorAll('.btn-buy, .btn-equip').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const res = economy.buySkin(e.target.dataset.skin);
        if (!res.success) {
          this.showToast(res.reason);
        } else {
          this.showToast(res.bought ? `🎉 Unlocked ${res.skin.name}!` : `Equipped ${res.skin.name}!`);
          this.renderShopContent('skins');
        }
      });
    });

    container.querySelectorAll('.btn-buy-map, .btn-equip-map').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const res = economy.buyMap(e.target.dataset.map);
        if (!res.success) {
          this.showToast(res.reason);
        } else {
          this.showToast(res.bought ? `🎉 Unlocked ${res.map.name}!` : `Equipped ${res.map.name}!`);
          this.renderShopContent('maps');
        }
      });
    });

    container.querySelectorAll('.btn-buy-pack').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const res = economy.purchaseCoinPack(e.target.dataset.pack);
        if (res.success) {
          this.showToast(`🪙 Purchased ${res.coinsAdded} Coins!`);
          this.renderShopContent('coins');
        }
      });
    });
  }

  async renderLeaderboardContent(category = 'score') {
    const container = document.getElementById('leaderboard-list-container');
    if (!container) return;

    container.innerHTML = '<div class="loading-spinner">Loading Rankings...</div>';
    const ranks = await leaderboard.getRanks(category);
    const cloudCfg = leaderboard.getCloudConfig();

    let cloudStatusHtml = '';
    if (leaderboard.isOnline) {
      cloudStatusHtml = `
        <div class="cloud-status-banner online">
          <span>🟢 LIVE CLOUD RANKINGS</span>
          <small>${cloudCfg.provider === 'firebase' ? 'Firebase RTDB' : 'Supabase'}</small>
        </div>
      `;
    } else if (cloudCfg.url) {
      cloudStatusHtml = `
        <div class="cloud-status-banner connecting">
          <span>🟡 OFFLINE / LOCAL BENCHMARK</span>
          <button class="btn-tiny" id="btn-recheck-cloud">Retry Sync</button>
        </div>
      `;
    } else {
      cloudStatusHtml = `
        <div class="cloud-status-banner local">
          <span>🏯 LOCAL DOJO SIMULATION</span>
          <button class="btn-tiny" id="btn-open-cloud-setup">⚡ Connect Firebase</button>
        </div>
      `;
    }

    let html = `
      ${cloudStatusHtml}
      <div class="leaderboard-tabs">
        <button class="lead-tab-btn ${category === 'score' ? 'active' : ''}" data-cat="score">🏆 High Score</button>
        <button class="lead-tab-btn ${category === 'coins' ? 'active' : ''}" data-cat="coins">🪙 Top Collectors</button>
        <button class="lead-tab-btn ${category === 'combo' ? 'active' : ''}" data-cat="combo">⚡ Max Combo</button>
      </div>
      <div class="leaderboard-list">
    `;

    ranks.forEach(entry => {
      let metric = (entry.score || 0).toLocaleString();
      if (category === 'coins') metric = `${(entry.coins || 0).toLocaleString()} 🪙`;
      if (category === 'combo') metric = `${entry.combo || 0}x`;

      const rankBadge = entry.rank === 1 ? '🥇' : (entry.rank === 2 ? '🥈' : (entry.rank === 3 ? '🥉' : `#${entry.rank}`));

      html += `
        <div class="lead-row ${entry.isCurrentPlayer ? 'is-player' : ''}">
          <div class="lead-rank">${rankBadge}</div>
          <div class="lead-user">
            <span class="lead-country">${entry.country || '🥷'}</span>
            <span class="lead-name">${entry.username || 'Shinobi'}</span>
            <span class="lead-badge">${entry.badge || 'Novice'}</span>
          </div>
          <div class="lead-score">${metric}</div>
        </div>
      `;
    });

    html += `</div>`;
    container.innerHTML = html;

    container.querySelectorAll('.lead-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => this.renderLeaderboardContent(e.target.dataset.cat));
    });

    document.getElementById('btn-recheck-cloud')?.addEventListener('click', () => {
      this.renderLeaderboardContent(category);
    });

    document.getElementById('btn-open-cloud-setup')?.addEventListener('click', () => {
      this.openModal(this.dom.settingsModal);
      this.renderSettingsContent();
    });
  }

  renderAchievementsContent() {
    const container = document.getElementById('achievements-list-container');
    if (!container) return;

    let html = '<div class="achievements-list">';
    CONFIG.ACHIEVEMENTS.forEach(ach => {
      const state = storage.getAchievement(ach.id);
      const isUnlocked = state.unlocked;
      const isClaimed = state.claimed;

      html += `
        <div class="ach-card ${isUnlocked ? 'unlocked' : 'locked'}">
          <div class="ach-icon">${ach.icon}</div>
          <div class="ach-info">
            <div class="ach-title">${ach.title} <span class="ach-badge">${ach.badge}</span></div>
            <div class="ach-desc">${ach.desc}</div>
            <div class="ach-reward">+${ach.reward} 🪙 Reward</div>
          </div>
          <div class="ach-action">
            ${isClaimed 
              ? '<span class="ach-claimed">CLAIMED</span>' 
              : (isUnlocked 
                  ? `<button class="btn-action btn-claim-ach" data-id="${ach.id}">CLAIM</button>` 
                  : '<span class="ach-locked-tag">🔒 LOCKED</span>'
                )
            }
          </div>
        </div>
      `;
    });
    html += '</div>';
    container.innerHTML = html;

    container.querySelectorAll('.btn-claim-ach').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const reward = achievements.claim(e.target.dataset.id);
        if (reward > 0) {
          this.showToast(`Claimed +${reward} Coins! 🪙`);
          this.renderAchievementsContent();
        }
      });
    });
  }

  renderSettingsContent() {
    const container = document.getElementById('settings-content-container');
    if (!container) return;

    const { sound, vibration } = storage.profile.settings;
    const cloudCfg = leaderboard.getCloudConfig();

    container.innerHTML = `
      <div class="settings-form">
        <div class="form-group">
          <label>Samurai Name</label>
          <div class="name-edit-box">
            <input type="text" id="setting-username" maxlength="15" value="${storage.profile.username}">
            <button class="btn-action" id="btn-save-name">SAVE</button>
          </div>
        </div>

        <div class="setting-toggle-row">
          <span>Game Audio & BGM</span>
          <input type="checkbox" id="setting-sound" ${sound ? 'checked' : ''}>
        </div>

        <div class="setting-toggle-row">
          <span>Haptic Vibration (Mobile)</span>
          <input type="checkbox" id="setting-vibration" ${vibration ? 'checked' : ''}>
        </div>

        <!-- Cloud Database Setup Section -->
        <div class="cloud-settings-card">
          <div class="cloud-card-header">
            <h4>🌐 ONLINE CLOUD LEADERBOARD</h4>
            <span class="cloud-chip ${leaderboard.isOnline ? 'online' : (cloudCfg.url ? 'pending' : 'offline')}">
              ${leaderboard.isOnline ? '🟢 Connected' : (cloudCfg.url ? '🟡 Configured' : '⚪ Offline')}
            </span>
          </div>
          <p class="cloud-card-desc">Sync high scores and rankings worldwide in real-time with Firebase Realtime Database or Supabase.</p>
          
          <div class="form-group" style="margin-top: 10px;">
            <label>Provider</label>
            <select id="setting-cloud-provider" class="cloud-input-select">
              <option value="firebase" ${cloudCfg.provider === 'firebase' ? 'selected' : ''}>Firebase Realtime Database (Recommended)</option>
              <option value="supabase" ${cloudCfg.provider === 'supabase' ? 'selected' : ''}>Supabase REST API</option>
            </select>
          </div>

          <div class="form-group">
            <label>Database URL</label>
            <input type="text" id="setting-cloud-url" placeholder="https://your-project-default-rtdb.firebaseio.com" value="${cloudCfg.url || ''}">
          </div>

          <div class="form-group" id="group-supabase-key" style="display: ${cloudCfg.provider === 'supabase' ? 'block' : 'none'};">
            <label>Supabase Anon Key</label>
            <input type="password" id="setting-cloud-key" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..." value="${cloudCfg.apiKey || ''}">
          </div>

          <div class="cloud-actions-row">
            <button class="btn-action" id="btn-save-cloud">💾 SAVE & TEST</button>
            <button class="btn-action btn-clear-cloud" id="btn-clear-cloud">RESET</button>
          </div>
          <div id="cloud-test-status" class="cloud-test-status"></div>
        </div>

        <div class="settings-footer">
          <p>Player ID: <small>${storage.profile.playerId}</small></p>
          <p>Dojo Chop v1.0.0 (Web + Android)</p>
        </div>
      </div>
    `;

    // Provider dropdown toggle for API key field
    document.getElementById('setting-cloud-provider')?.addEventListener('change', (e) => {
      const isSupabase = e.target.value === 'supabase';
      const keyGroup = document.getElementById('group-supabase-key');
      const urlInput = document.getElementById('setting-cloud-url');
      if (keyGroup) keyGroup.style.display = isSupabase ? 'block' : 'none';
      if (urlInput && !urlInput.value) {
        urlInput.placeholder = isSupabase ? 'https://xxxx.supabase.co' : 'https://your-project-default-rtdb.firebaseio.com';
      }
    });

    // Save and Test Cloud Connection
    document.getElementById('btn-save-cloud')?.addEventListener('click', async () => {
      const statusDiv = document.getElementById('cloud-test-status');
      const provider = document.getElementById('setting-cloud-provider')?.value || 'firebase';
      const url = document.getElementById('setting-cloud-url')?.value.trim() || '';
      const apiKey = document.getElementById('setting-cloud-key')?.value.trim() || '';

      if (statusDiv) {
        statusDiv.className = 'cloud-test-status testing';
        statusDiv.textContent = '⏳ Testing connection to cloud database...';
      }

      const cfg = { enabled: true, provider, url, apiKey };
      const testResult = await leaderboard.testConnection(cfg);

      storage.saveCloudConfig(cfg);

      if (statusDiv) {
        statusDiv.className = `cloud-test-status ${testResult.success ? 'success' : 'error'}`;
        statusDiv.textContent = testResult.message;
      }

      if (testResult.success) {
        this.showToast('Cloud database connected successfully!');
        // Submit current high score immediately
        await leaderboard.submitScore(storage.profile.highScore, storage.profile.totalChops, storage.profile.highestCombo);
      }
    });

    // Reset cloud config
    document.getElementById('btn-clear-cloud')?.addEventListener('click', () => {
      storage.saveCloudConfig({ enabled: false, provider: 'firebase', url: '', apiKey: '' });
      this.showToast('Reset to local offline mode.');
      this.renderSettingsContent();
    });

    document.getElementById('btn-save-name')?.addEventListener('click', () => {
      const input = document.getElementById('setting-username');
      if (input && input.value.trim()) {
        storage.setUsername(input.value);
        this.showToast('Name updated successfully!');
        this.updateHeaderStats();
      }
    });

    document.getElementById('setting-sound')?.addEventListener('change', (e) => {
      storage.updateSettings({ sound: e.target.checked });
      audio.applySettings();
    });

    document.getElementById('setting-vibration')?.addEventListener('change', (e) => {
      storage.updateSettings({ vibration: e.target.checked });
    });
  }
}
