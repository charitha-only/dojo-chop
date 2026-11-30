import { CONFIG } from '../config.js';
import { storage } from '../storage.js';
import { skinRenderer } from './skins.js';

export class GameRenderer {
  constructor(canvas) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d');
    
    // Internal coordinate space
    this.W = CONFIG.CANVAS.W;
    this.H = CONFIG.CANVAS.H;
    this.GY = CONFIG.CANVAS.GY;
    this.SH = CONFIG.CANVAS.SH;
    this.TX = CONFIG.CANVAS.TX;
    this.TW = CONFIG.CANVAS.TW;
    this.FONT = CONFIG.CANVAS.FONT;

    // 1. Clean Sunset Temple Environment (Background tree removed, full sun exposed!)
    this.sunsetBg = new Image();
    this.sunsetBg.src = 'assets/bg_temple_clean.jpg';
    this.sunsetLoaded = false;
    this.sunsetBg.onload = () => {
      this.sunsetLoaded = true;
    };

    // 2. Exact Playable Tree Trunk & Branches extracted from user's image
    this.treeSegImg = new Image();
    this.treeSegImg.src = 'assets/tree_segment.png';
    this.branchLeftImg = new Image();
    this.branchLeftImg.src = 'assets/tree_branch_left.png';
    this.branchRightImg = new Image();
    this.branchRightImg.src = 'assets/tree_branch_right.png';

    // Responsive setup
    this.resize();
    window.addEventListener('resize', () => this.resize());

    // Ambient stars for night transition
    this.stars = Array.from({ length: 45 }, () => ({
      x: Math.random() * this.W,
      y: Math.random() * 300,
      r: Math.random() * 1.5 + 0.5
    }));

    // Floating particles (Sakura petals & autumn leaves matching Image 2)
    this.particles = Array.from({ length: 28 }, () => ({
      x: Math.random() * this.W,
      y: Math.random() * this.H,
      vy: 20 + Math.random() * 30,
      vx: 15 + Math.random() * 25,
      ph: Math.random() * 6.28,
      s: 2.5 + Math.random() * 4,
      rot: Math.random() * 6.28,
      type: Math.random() < 0.5 ? 'sakura' : 'leaf'
    }));
  }

  resize() {
    this.cv.width = this.W * 2;
    this.cv.height = this.H * 2;
  }

  hexToRgb(h) {
    return [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  }

  mixColors(a, b, k) {
    const c1 = this.hexToRgb(a);
    const c2 = this.hexToRgb(b);
    return 'rgb(' + c1.map((v, i) => Math.round(v + (c2[i] - v) * k)).join(',') + ')';
  }

  /**
   * Exact Tree Trunk Segment, Branches & Special Items (Coins, Time, Magnet, Bomb)
   */
  drawSegment(y, seg, idx = 0, level = 1, clock = 0) {
    const x = this.TX - this.TW / 2;
    const ctx = this.ctx;

    // 1. Draw Authentic Cedar Wood Trunk Segment with Iron Band & Rivets
    if (this.treeSegImg.complete && this.treeSegImg.naturalWidth > 0) {
      ctx.drawImage(this.treeSegImg, x, y, this.TW, this.SH);
      // Soft ambient 3D cylinder edge shadows
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(x, y, 4, this.SH);
      ctx.fillRect(x + this.TW - 4, y, 4, this.SH);
    } else {
      const trunkGrad = ctx.createLinearGradient(x, y, x + this.TW, y);
      trunkGrad.addColorStop(0, '#5a2d12');
      trunkGrad.addColorStop(0.5, '#ad602c');
      trunkGrad.addColorStop(1, '#4a230c');
      ctx.fillStyle = trunkGrad;
      ctx.fillRect(x, y, this.TW, this.SH - 1);
      ctx.fillStyle = '#495057';
      ctx.fillRect(x, y + this.SH - 12, this.TW, 8);
    }

    // Level 2: Glowing Mystic Red Ninja Runes etched on the cedar tree
    if (level === 2) {
      ctx.save();
      ctx.shadowColor = '#ff1e42';
      ctx.shadowBlur = 8;
      ctx.fillStyle = 'rgba(255, 40, 70, 0.75)';
      ctx.fillRect(x + 10, y + 12, 3, 14);
      ctx.fillRect(x + 10, y + 18, 12, 2.5);
      ctx.fillRect(x + this.TW - 14, y + 8, 3, 16);
      ctx.restore();
    }

    // 2. Draw Authentic Wooden Step Ledges & Branches
    if (seg.b) {
      if (seg.b < 0) {
        // Left Branch Ledge
        const bx = x - 64;
        const by = y + this.SH / 2 - 14;
        if (this.branchLeftImg.complete && this.branchLeftImg.naturalWidth > 0) {
          ctx.drawImage(this.branchLeftImg, bx, by, 66, 32);
        } else {
          ctx.fillStyle = '#6b3515';
          ctx.fillRect(bx, by, 64, 14);
        }
      } else {
        // Right Branch Ledge
        const bx = x + this.TW - 2;
        const by = y + this.SH / 2 - 16;
        if (this.branchRightImg.complete && this.branchRightImg.naturalWidth > 0) {
          ctx.drawImage(this.branchRightImg, bx, by, 66, 36);
        } else {
          ctx.fillStyle = '#6b3515';
          ctx.fillRect(bx, by, 64, 14);
        }
      }
    }

    // 3. SPECIAL ITEMS & POWER-UPS ON TRUNK
    const badgeCY = y + this.SH / 2;

    // A) 🪙 2X GOLD COIN
    if (seg.coin) {
      ctx.save();
      ctx.shadowColor = '#ffd23f';
      ctx.shadowBlur = 14;
      const coinGrad = ctx.createRadialGradient(this.TX, badgeCY, 2, this.TX, badgeCY, 17);
      coinGrad.addColorStop(0, '#fff3b0');
      coinGrad.addColorStop(0.6, '#ffd23f');
      coinGrad.addColorStop(1, '#b8860b');
      ctx.fillStyle = coinGrad;
      ctx.beginPath();
      ctx.arc(this.TX, badgeCY, 16.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7a4f00';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#5c3b00';
      ctx.font = 'bold 13px ' + this.FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('2X', this.TX, badgeCY + 1);
      ctx.restore();
    }

    // B) ⏳ TIME BOOST HOURGLASS (Refuels energy / time)
    if (seg.time) {
      ctx.save();
      ctx.shadowColor = '#00f5d4';
      ctx.shadowBlur = 16;
      const timeGrad = ctx.createRadialGradient(this.TX, badgeCY, 2, this.TX, badgeCY, 17);
      timeGrad.addColorStop(0, '#e0fbfc');
      timeGrad.addColorStop(0.6, '#00f5d4');
      timeGrad.addColorStop(1, '#007f5f');
      ctx.fillStyle = timeGrad;
      ctx.beginPath();
      ctx.arc(this.TX, badgeCY, 16.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#005f73';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#0a231f';
      ctx.font = 'bold 15px ' + this.FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⏳', this.TX, badgeCY);
      ctx.restore();
    }

    // C) 🧲 COIN MAGNET (Draws extra coins for 10s)
    if (seg.magnet) {
      ctx.save();
      ctx.shadowColor = '#00bbf9';
      ctx.shadowBlur = 16;
      const magGrad = ctx.createRadialGradient(this.TX, badgeCY, 2, this.TX, badgeCY, 17);
      magGrad.addColorStop(0, '#e2f6ff');
      magGrad.addColorStop(0.6, '#00bbf9');
      magGrad.addColorStop(1, '#00509d');
      ctx.fillStyle = magGrad;
      ctx.beginPath();
      ctx.arc(this.TX, badgeCY, 16.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#00296b';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#031926';
      ctx.font = 'bold 15px ' + this.FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🧲', this.TX, badgeCY);
      ctx.restore();
    }

    // D) 💣 TNT BOMB BLAST (Clears 5 segments in a massive explosion)
    if (seg.bomb) {
      ctx.save();
      ctx.shadowColor = '#ff3366';
      ctx.shadowBlur = 18;
      const bombGrad = ctx.createRadialGradient(this.TX, badgeCY, 2, this.TX, badgeCY, 17);
      bombGrad.addColorStop(0, '#ffe3e8');
      bombGrad.addColorStop(0.5, '#ff3366');
      bombGrad.addColorStop(1, '#800f2f');
      ctx.fillStyle = bombGrad;
      ctx.beginPath();
      ctx.arc(this.TX, badgeCY, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#370617';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Flashing spark on fuse
      const sparkPulse = Math.sin(clock * 14) > 0;
      if (sparkPulse) {
        ctx.fillStyle = '#ffd23f';
        ctx.fillRect(this.TX + 6, badgeCY - 16, 5, 5);
      }

      ctx.fillStyle = '#2b000b';
      ctx.font = 'bold 15px ' + this.FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💣', this.TX, badgeCY);
      ctx.restore();
    }
  }

  drawText(t, x, y, size, col = '#ffffff', align = 'center') {
    this.ctx.font = 'bold ' + size + 'px ' + this.FONT;
    this.ctx.textAlign = align;
    this.ctx.textBaseline = 'middle';
    this.ctx.lineWidth = Math.max(3, size / 7);
    this.ctx.strokeStyle = 'rgba(15, 8, 24, 0.85)';
    this.ctx.lineJoin = 'round';
    this.ctx.strokeText(t, x, y);
    this.ctx.fillStyle = col;
    this.ctx.fillText(t, x, y);
  }

  render(game) {
    const { ctx, W, H, GY, SH, TX } = this;
    ctx.setTransform(2, 0, 0, 2, 0, 0);

    ctx.save();
    // Screen shake
    if (game.shake > 0.5) {
      ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    }

    const isStage2 = game.level === 2;
    const isStage3 = game.level === 3;

    // --- 1. RENDER CLEAN SUNSET TEMPLE BACKGROUND (No Tree Behind!) ---
    if (this.sunsetLoaded || (this.sunsetBg.complete && this.sunsetBg.naturalWidth > 0)) {
      const bgW = this.sunsetBg.width || 1024;
      const bgH = this.sunsetBg.height || 571;
      const scale = H / bgH; // Scale to cover height (approx 1.12)
      const renderW = bgW * scale;
      const parallax = game.side * 10;
      const renderX = (W - renderW) / 2 + parallax;

      ctx.drawImage(this.sunsetBg, renderX, 0, renderW, H);

      if (isStage3) {
        // ==============================================================
        // STAGE 3 (6000+ SCORE): MIDNIGHT THUNDERSTORM DOJO!
        // ==============================================================
        ctx.fillStyle = 'rgba(6, 10, 28, 0.72)';
        ctx.fillRect(0, 0, W, H);

        // Electric Thunder Aura
        const thunderPulse = 0.3 + Math.sin(game.clock * 4) * 0.15;
        const stormGrad = ctx.createRadialGradient(W / 2 + parallax * 0.4, GY - 70, 20, W / 2, GY - 70, 290);
        stormGrad.addColorStop(0, `rgba(0, 245, 212, ${thunderPulse + 0.25})`);
        stormGrad.addColorStop(0.5, `rgba(0, 119, 182, ${thunderPulse * 0.7})`);
        stormGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = stormGrad;
        ctx.fillRect(0, 0, W, H);

        // Dynamic Lightning Strike Flash
        if (Math.sin(game.clock * 11) > 0.94) {
          ctx.fillStyle = 'rgba(220, 250, 255, 0.35)';
          ctx.fillRect(0, 0, W, H);
        }

      } else if (isStage2) {
        // ==============================================================
        // STAGE 2 (3000+ SCORE): BLOOD MOON VOLCANIC DOJO!
        // ==============================================================
        // Deep Blood Moon crimson overlay
        ctx.fillStyle = 'rgba(85, 8, 28, 0.52)';
        ctx.fillRect(0, 0, W, H);

        // Giant Blood Moon Corona
        const moonPulse = 0.35 + Math.sin(game.clock * 3) * 0.12;
        const bloodMoonGrad = ctx.createRadialGradient(W / 2 + parallax * 0.4, GY - 70, 25, W / 2 + parallax * 0.4, GY - 70, 280);
        bloodMoonGrad.addColorStop(0, `rgba(255, 30, 66, ${moonPulse + 0.3})`);
        bloodMoonGrad.addColorStop(0.4, `rgba(217, 4, 41, ${moonPulse * 0.8})`);
        bloodMoonGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bloodMoonGrad;
        ctx.fillRect(0, 0, W, H);

        // Occasional mystic thunder flash
        if (Math.sin(game.clock * 7) > 0.96) {
          ctx.fillStyle = 'rgba(255, 120, 150, 0.22)';
          ctx.fillRect(0, 0, W, H);
        }

      } else {
        // ==============================================================
        // STAGE 1 (0 - 2999 SCORE): GOLDEN SUNSET PAGODA SHRINE
        // ==============================================================
        const sunPulse = 0.2 + Math.sin(game.clock * 2) * 0.08;
        const sunGrad = ctx.createRadialGradient(W / 2 + parallax * 0.4, GY - 70, 15, W / 2, GY - 70, 260);
        sunGrad.addColorStop(0, `rgba(255, 210, 63, ${sunPulse + 0.12})`);
        sunGrad.addColorStop(0.5, `rgba(240, 138, 75, ${sunPulse * 0.55})`);
        sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, W, H);

        // Nightfall darken transition as chops increase
        if (game.dispC > 60) {
          const nightAlpha = Math.min(0.72, (game.dispC - 60) / 120);
          ctx.fillStyle = `rgba(14, 10, 32, ${nightAlpha})`;
          ctx.fillRect(0, 0, W, H);

          ctx.fillStyle = `rgba(255, 255, 255, ${nightAlpha * 0.9})`;
          this.stars.forEach(s => ctx.fillRect(s.x, s.y, s.r, s.r));
        }
      }

    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, GY);
      sky.addColorStop(0, isStage3 ? '#03045e' : (isStage2 ? '#9d0208' : '#f08a4b'));
      sky.addColorStop(1, isStage3 ? '#0077b6' : (isStage2 ? '#370617' : '#ffd23f'));
      ctx.fillStyle = sky;
      ctx.fillRect(-20, -20, W + 40, H + 40);
    }

    // --- 2. Ground Platform (Ancient Stone Dojo Floor) ---
    const groundGrad = ctx.createLinearGradient(0, GY, 0, H);
    groundGrad.addColorStop(0, isStage2 ? '#24080a' : '#2e1c14');
    groundGrad.addColorStop(0.1, isStage2 ? '#3d0c10' : '#4a2d1e');
    groundGrad.addColorStop(1, isStage2 ? '#120405' : '#1a100b');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, GY, W, H - GY);

    // Stone trim curb
    ctx.fillStyle = isStage2 ? '#9d0208' : '#6b4226';
    ctx.fillRect(0, GY, W, 5);

    // --- 3. Floating Weather Particles ---
    this.particles.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot + game.clock * 2);

      if (isStage3) {
        // Stage 3: Angled torrential rain streaks
        p.y += 260 * 0.016;
        p.x -= 80 * 0.016;
        if (p.y > H + 10) p.y = -10;
        if (p.x < -10) p.x = W + 10;
        ctx.strokeStyle = 'rgba(162, 210, 255, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-5, 14);
        ctx.stroke();
      } else if (isStage2) {
        // Stage 2: Fiery Volcanic Embers drifting upward!
        p.y -= 25 * 0.016; // Drift up
        if (p.y < -10) p.y = H + 10;
        ctx.fillStyle = Math.random() < 0.5 ? '#ff4d6d' : '#ffb703';
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
      } else {
        // Stage 1: Sakura & Autumn Leaves falling downward
        if (p.type === 'sakura') {
          ctx.fillStyle = '#ff758f';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.s * 1.4, p.s * 0.8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffccd5';
          ctx.fillRect(-1, -1, 2, 2);
        } else {
          ctx.fillStyle = '#f08a4b';
          ctx.beginPath();
          ctx.moveTo(0, -p.s);
          ctx.lineTo(p.s * 1.2, 0);
          ctx.lineTo(0, p.s);
          ctx.lineTo(-p.s * 0.8, 0);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    });

    // --- 4. Central Playable Tree Trunk ---
    game.segs.forEach((s, idx) => {
      const y = GY - (idx + 1) * SH - game.drop;
      if (y > -SH && y < GY) this.drawSegment(y, s, idx, game.level, game.clock);
    });

    // Flying Cut Chunks with 3D rotation
    game.chunks.forEach(ch => {
      ctx.save();
      ctx.translate(ch.x, ch.y + SH / 2);
      ctx.rotate(ch.r);
      ctx.translate(-TX, -SH / 2);
      this.drawSegment(0, ch.s, 0, game.level, game.clock);
      ctx.restore();
    });

    // Flying Wood Chips / Blast Sparks
    ctx.fillStyle = isStage2 ? '#ffb703' : '#ad602c';
    game.chips.forEach(p => ctx.fillRect(p.x, p.y, 5, 5));

    // --- 4.5. Cinematic Anime Katana Slash Rays & Dark Vignette ---
    if (game.jutsuActive || (game.slashes && game.slashes.length > 0)) {
      ctx.save();
      // Cinematic dark frame
      ctx.fillStyle = 'rgba(8, 3, 14, 0.52)';
      ctx.fillRect(0, 0, W, H);

      // Dynamic Laser Sharp Katana Slices across tree
      if (game.slashes) {
        game.slashes.forEach(sl => {
          ctx.save();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 4.5 * Math.min(1, sl.t);
          ctx.shadowColor = '#ffd23f';
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.moveTo(sl.x1, sl.y1);
          ctx.lineTo(sl.x2, sl.y2);
          ctx.stroke();

          ctx.strokeStyle = '#ff0054';
          ctx.lineWidth = 2 * Math.min(1, sl.t);
          ctx.beginPath();
          ctx.moveTo(sl.x1 + 3, sl.y1);
          ctx.lineTo(sl.x2 + 3, sl.y2);
          ctx.stroke();
          ctx.restore();
        });
      }
      ctx.restore();
    }

    // --- 5. 3D Character Facing the Tree & Performing 4 Authentic Moves ---
    skinRenderer.drawPlayer(
      ctx,
      game.state,
      game.side,
      game.punch,
      game.overT,
      game.clock,
      game.punchHand,
      game.punchTotal,
      game.combo,
      game.attackType,
      game.duckTimer
    );

    // Floating Points & Combo Texts
    game.texts.forEach(t => {
      ctx.globalAlpha = Math.min(1, t.t * 2);
      this.drawText(t.txt, t.x, t.y, 22, t.col);
      ctx.globalAlpha = 1;
    });

    // --- 6. LEVEL UP BANNER ANIMATION (STAGE 2 / STAGE 3) ---
    if (game.levelBanner) {
      ctx.save();
      const bannerPulse = 0.8 + Math.sin(game.clock * 10) * 0.2;
      ctx.fillStyle = 'rgba(15, 3, 8, 0.88)';
      ctx.fillRect(0, H / 2 - 55, W, 110);
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 3;
      ctx.strokeRect(0, H / 2 - 55, W, 110);

      this.drawText(game.levelBanner.text, W / 2, H / 2 - 20, 20, '#ffd23f');
      this.drawText(game.levelBanner.sub, W / 2, H / 2 + 15, 14, '#ff4d6d');
      ctx.restore();
    }

    ctx.restore();

    // --- 7. HUD ---
    if (game.state !== 'menu') {
      this.renderHUD(game);
    }
  }

  renderHUD(game) {
    const { ctx, W } = this;

    // Energy background bar
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    [[28, 14], [20, 24], [26, 24], [22, 34], [34, 21], [27, 21]].forEach((p, j) =>
      j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])
    );
    ctx.fill();

    ctx.fillStyle = 'rgba(10, 6, 18, 0.65)';
    ctx.fillRect(42, 16, 170, 14);
    // Dynamic energy fill
    ctx.fillStyle = this.mixColors('#e03a2f', '#ffd23f', game.energy);
    ctx.fillRect(44, 18, 166 * game.energy, 10);

    // --- Jutsu Rage Charge Meter (Below Energy Bar) ---
    const jutsuRatio = Math.min(1.0, game.jutsu || 0);
    const isJutsuReady = jutsuRatio >= 1.0;

    ctx.fillStyle = 'rgba(10, 6, 18, 0.75)';
    ctx.fillRect(42, 34, 170, 7);

    if (isJutsuReady) {
      const pulse = 0.8 + Math.sin(game.clock * 14) * 0.2;
      ctx.fillStyle = `rgba(255, 210, 63, ${pulse})`;
      ctx.fillRect(44, 35, 166, 5);

      // Jutsu Ready Alert Callout
      this.drawText('⚔️ KATANA JUTSU READY! [SPACE]', 44 + 83, 49, 9, '#ffd23f');
    } else {
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(44, 35, 166 * jutsuRatio, 5);
    }

    // Active Multiplier / Power-ups Banner
    let bannerOffset = 230;
    if (game.mult > 1) {
      this.drawText('2X ' + Math.ceil(game.multT) + 's', bannerOffset, 23, 15, '#ffd23f');
      bannerOffset += 55;
    }
    if (game.magnetTimer > 0) {
      this.drawText('🧲 ' + Math.ceil(game.magnetTimer) + 's', bannerOffset, 23, 15, '#00bbf9');
    }

    // Dodge Ready Status Indicator in HUD
    const dodgeReady = (game.dodgeCooldown || 0) <= 0;
    const dodgeText = dodgeReady ? '🥋 DODGE [↓] READY' : `🥋 [↓] ${game.dodgeCooldown.toFixed(1)}s`;
    const dodgeColor = dodgeReady ? '#00f5d4' : 'rgba(255, 255, 255, 0.4)';
    this.drawText(dodgeText, W - 60, 23, 11, dodgeColor, 'right');

    // Stage Badge (STAGE 1 vs STAGE 2 vs STAGE 3)
    let stageText = 'STAGE 1: SUNSET DOJO';
    let stageColor = '#ff9a8a';
    if (game.level === 3) {
      stageText = '⚡ STAGE 3: THUNDERSTORM DOJO';
      stageColor = '#00f5d4';
    } else if (game.level === 2) {
      stageText = '🔥 STAGE 2: BLOOD MOON';
      stageColor = '#ff4d6d';
    }
    this.drawText(stageText, W / 2, 50, 12, stageColor);

    // Score & Chops Counter
    this.drawText(String(game.score), W / 2, 82, 46, '#ffffff');
    this.drawText('CHOPS ' + game.chops, W / 2, 112, 14, '#ffd23f');

    // Combo Counter
    if (game.combo >= 3) {
      const comboColor = game.combo >= 20 ? '#ff4d6d' : (game.combo >= 10 ? '#ffd23f' : '#00f5d4');
      const comboText = `${game.combo}x COMBO!`;
      this.drawText(comboText, W / 2, 138, 18, comboColor);
    }
  }
}
