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
   * Exact Tree Trunk Segment & Branches extracted directly from user's image
   */
  drawSegment(y, seg, idx = 0) {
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
      // High-quality procedural fallback
      const trunkGrad = ctx.createLinearGradient(x, y, x + this.TW, y);
      trunkGrad.addColorStop(0, '#5a2d12');
      trunkGrad.addColorStop(0.5, '#ad602c');
      trunkGrad.addColorStop(1, '#4a230c');
      ctx.fillStyle = trunkGrad;
      ctx.fillRect(x, y, this.TW, this.SH - 1);
      // Iron band
      ctx.fillStyle = '#495057';
      ctx.fillRect(x, y + this.SH - 12, this.TW, 8);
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

    // 3. 2X Gold Coin Badge
    if (seg.coin) {
      ctx.save();
      ctx.shadowColor = '#ffd23f';
      ctx.shadowBlur = 14;

      const coinGrad = ctx.createRadialGradient(this.TX, y + this.SH / 2, 2, this.TX, y + this.SH / 2, 17);
      coinGrad.addColorStop(0, '#fff3b0');
      coinGrad.addColorStop(0.6, '#ffd23f');
      coinGrad.addColorStop(1, '#b8860b');
      ctx.fillStyle = coinGrad;
      ctx.beginPath();
      ctx.arc(this.TX, y + this.SH / 2, 16.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7a4f00';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#5c3b00';
      ctx.font = 'bold 13px ' + this.FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('2X', this.TX, y + this.SH / 2 + 1);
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

    // --- 1. RENDER CLEAN SUNSET TEMPLE BACKGROUND (No Tree Behind!) ---
    if (this.sunsetLoaded || (this.sunsetBg.complete && this.sunsetBg.naturalWidth > 0)) {
      const bgW = this.sunsetBg.width || 1024;
      const bgH = this.sunsetBg.height || 571;
      const scale = H / bgH; // Scale to cover height (approx 1.12)
      const renderW = bgW * scale; // Approx 1148px
      const parallax = game.side * 10;
      const renderX = (W - renderW) / 2 + parallax;

      ctx.drawImage(this.sunsetBg, renderX, 0, renderW, H);

      // Warm Sunset Sun Pulse & God Rays (Full uninterrupted golden sun circle!)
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

        // Stars emerge at night
        ctx.fillStyle = `rgba(255, 255, 255, ${nightAlpha * 0.9})`;
        this.stars.forEach(s => ctx.fillRect(s.x, s.y, s.r, s.r));
      }

    } else {
      // Fallback Sky gradient while image loads
      const sky = ctx.createLinearGradient(0, 0, 0, GY);
      sky.addColorStop(0, '#f08a4b');
      sky.addColorStop(1, '#ffd23f');
      ctx.fillStyle = sky;
      ctx.fillRect(-20, -20, W + 40, H + 40);
    }

    // --- 2. Ground Platform (Ancient Stone Dojo Floor) ---
    const groundGrad = ctx.createLinearGradient(0, GY, 0, H);
    groundGrad.addColorStop(0, '#2e1c14');
    groundGrad.addColorStop(0.1, '#4a2d1e');
    groundGrad.addColorStop(1, '#1a100b');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, GY, W, H - GY);

    // Stone trim curb
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(0, GY, W, 5);

    // --- 3. Floating Weather Particles (Sakura & Autumn Leaves) ---
    this.particles.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot + game.clock * 2);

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
      ctx.restore();
    });

    // --- 4. Central Playable Tree Trunk (The tree from the image!) ---
    game.segs.forEach((s, idx) => {
      const y = GY - (idx + 1) * SH - game.drop;
      if (y > -SH && y < GY) this.drawSegment(y, s, idx);
    });

    // Flying Cut Chunks with 3D rotation
    game.chunks.forEach(ch => {
      ctx.save();
      ctx.translate(ch.x, ch.y + SH / 2);
      ctx.rotate(ch.r);
      ctx.translate(-TX, -SH / 2);
      this.drawSegment(0, ch.s, 0);
      ctx.restore();
    });

    // Flying Wood Chips
    ctx.fillStyle = '#ad602c';
    game.chips.forEach(p => ctx.fillRect(p.x, p.y, 5, 5));

    // --- 5. 3D Character Facing the Tree & Punching With Hands ---
    skinRenderer.drawPlayer(ctx, game.state, game.side, game.punch, game.overT, game.clock, game.punchHand, game.punchTotal, game.combo);

    // Floating Points & Combo Texts
    game.texts.forEach(t => {
      ctx.globalAlpha = Math.min(1, t.t * 2);
      this.drawText(t.txt, t.x, t.y, 22, t.col);
      ctx.globalAlpha = 1;
    });

    ctx.restore();

    // --- 6. HUD ---
    if (game.state !== 'menu') {
      this.renderHUD(game);
    }
  }

  renderHUD(game) {
    const { ctx, W } = this;
    // Energy / Timer bar
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    [[28, 14], [20, 24], [26, 24], [22, 34], [34, 21], [27, 21]].forEach((p, j) =>
      j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])
    );
    ctx.fill();

    // Energy background bar
    ctx.fillStyle = 'rgba(10, 6, 18, 0.65)';
    ctx.fillRect(42, 16, 170, 14);
    // Dynamic energy fill
    ctx.fillStyle = this.mixColors('#e03a2f', '#ffd23f', game.energy);
    ctx.fillRect(44, 18, 166 * game.energy, 10);

    // Active 2X multiplier banner
    if (game.mult > 1) {
      this.drawText('2X  ' + Math.ceil(game.multT) + 's', 260, 23, 16, '#ffd23f');
    }

    // Score & Chops Counter
    this.drawText(String(game.score), W / 2, 75, 46, '#ffffff');
    this.drawText('CHOPS ' + game.chops, W / 2, 106, 14, '#ffd23f');

    // Combo Counter
    if (game.combo >= 3) {
      const comboColor = game.combo >= 20 ? '#ff4d6d' : (game.combo >= 10 ? '#ffd23f' : '#00f5d4');
      const comboText = `${game.combo}x COMBO!`;
      this.drawText(comboText, W / 2, 134, 18, comboColor);
    }
  }
}
