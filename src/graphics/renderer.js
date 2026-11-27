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

    // Load User's Sunset Temple Environment
    this.sunsetBg = new Image();
    this.sunsetBg.src = 'assets/bg_temple_sunset.jpg';
    this.sunsetLoaded = false;
    this.sunsetBg.onload = () => {
      this.sunsetLoaded = true;
    };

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
   * 3D Iron-Banded Ancient Cedar Trunk matching Image 2
   */
  drawSegment(y, seg, idx = 0) {
    const x = this.TX - this.TW / 2;
    const ctx = this.ctx;

    // 1. 3D Cylindrical Cedar Wood Texture
    const trunkGrad = ctx.createLinearGradient(x, y, x + this.TW, y);
    trunkGrad.addColorStop(0, '#5a2d12');   // Left edge shadow
    trunkGrad.addColorStop(0.2, '#87461d');
    trunkGrad.addColorStop(0.5, '#ad602c'); // Center bark highlight
    trunkGrad.addColorStop(0.85, '#87461d');
    trunkGrad.addColorStop(1, '#4a230c');   // Right shadow
    ctx.fillStyle = trunkGrad;
    ctx.fillRect(x, y, this.TW, this.SH - 1);

    // Vertical bark grain strips
    ctx.fillStyle = 'rgba(40, 15, 5, 0.35)';
    ctx.fillRect(x + 12, y, 2.5, this.SH - 1);
    ctx.fillRect(x + 28, y, 1.8, this.SH - 1);
    ctx.fillRect(x + 42, y, 2, this.SH - 1);

    // Bark highlight seam
    ctx.fillStyle = 'rgba(255, 190, 120, 0.25)';
    ctx.fillRect(x + 20, y, 2, this.SH - 1);

    // Trunk joint crease
    ctx.fillStyle = '#301305';
    ctx.fillRect(x, y + this.SH - 3, this.TW, 3);

    // 2. Steel Iron Reinforcement Band with Rivets (as in Image 2)
    const bandY = y + this.SH - 14;
    const ironGrad = ctx.createLinearGradient(x, bandY, x + this.TW, bandY);
    ironGrad.addColorStop(0, '#2d303a');
    ironGrad.addColorStop(0.3, '#5c6375');
    ironGrad.addColorStop(0.6, '#8e96aa'); // Specular steel reflection
    ironGrad.addColorStop(1, '#23262e');
    ctx.fillStyle = ironGrad;
    ctx.fillRect(x - 1, bandY, this.TW + 2, 7);

    // Iron Band Rivets (screws)
    ctx.fillStyle = '#181a20';
    [6, 18, 30, 42, 50].forEach(rx => {
      ctx.fillRect(x + rx, bandY + 2, 2, 2.5);
    });

    // 3. Shimenawa Sacred Straw Rope Wrap (Every 3rd segment)
    if (idx % 3 === 1) {
      const ropeY = y + 8;
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(x - 2, ropeY, this.TW + 4, 5);
      ctx.fillStyle = '#faedcd';
      for (let rx = 0; rx < this.TW; rx += 7) {
        ctx.fillRect(x + rx, ropeY, 3, 5);
      }
    }

    // 4. Branch / Wooden Step Ledge matching Image 2
    if (seg.b) {
      const isLeft = seg.b < 0;
      const bx = isLeft ? x - 68 : x + this.TW;
      const branchY = y + this.SH / 2 - 8;

      // Wooden Plank Step Ledge
      const branchGrad = ctx.createLinearGradient(bx, branchY, bx + 68, branchY);
      branchGrad.addColorStop(0, isLeft ? '#4a230c' : '#87461d');
      branchGrad.addColorStop(1, isLeft ? '#87461d' : '#4a230c');
      ctx.fillStyle = branchGrad;
      ctx.fillRect(bx, branchY, 68, 15);

      // Top highlight of branch step
      ctx.fillStyle = '#ad602c';
      ctx.fillRect(bx, branchY, 68, 3.5);

      // Support bracket underneath
      ctx.fillStyle = '#3a1a08';
      ctx.beginPath();
      if (isLeft) {
        ctx.moveTo(x, branchY + 15);
        ctx.lineTo(x, branchY + 24);
        ctx.lineTo(x - 20, branchY + 15);
      } else {
        ctx.moveTo(x + this.TW, branchY + 15);
        ctx.lineTo(x + this.TW, branchY + 24);
        ctx.lineTo(x + this.TW + 20, branchY + 15);
      }
      ctx.fill();

      // Gnarled wood branch tip
      ctx.fillStyle = '#2d1406';
      const tipX = isLeft ? bx + 4 : bx + 62;
      ctx.fillRect(tipX, branchY - 2, 6, 8);
    }

    // 5. 2X Gold Coin Badge
    if (seg.coin) {
      ctx.save();
      ctx.shadowColor = '#ffd23f';
      ctx.shadowBlur = 12;

      // Golden coin circle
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

    // --- 1. RENDER USER'S SUNSET TEMPLE ENVIRONMENT (Image 2) ---
    if (this.sunsetLoaded || (this.sunsetBg.complete && this.sunsetBg.naturalWidth > 0)) {
      // Dynamic scaling to cover 360x640 canvas
      const bgW = this.sunsetBg.width || 1024;
      const bgH = this.sunsetBg.height || 571;
      const scale = H / bgH; // Scale to cover height (approx 1.12)
      const renderW = bgW * scale; // Approx 1148px
      // Dynamic camera parallax panning with character side
      const parallax = game.side * 12;
      const renderX = (W - renderW) / 2 + parallax;

      ctx.drawImage(this.sunsetBg, renderX, 0, renderW, H);

      // Warm Sunset Sun Pulse & God Rays
      const sunPulse = 0.2 + Math.sin(game.clock * 2) * 0.08;
      const sunGrad = ctx.createRadialGradient(W / 2 + parallax * 0.4, GY - 70, 15, W / 2, GY - 70, 260);
      sunGrad.addColorStop(0, `rgba(255, 210, 63, ${sunPulse + 0.15})`);
      sunGrad.addColorStop(0.5, `rgba(240, 138, 75, ${sunPulse * 0.6})`);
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
      sky.addColorStop(1, '#ffd27a');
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

    // Dojo stone curb trim
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(0, GY, W, 5);

    // --- 3. Floating Weather Particles (Sakura & Autumn Leaves) ---
    this.particles.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot + game.clock * 2);

      if (p.type === 'sakura') {
        // Pink Sakura Blossom Petal
        ctx.fillStyle = '#ff758f';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.s * 1.4, p.s * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        // Inner petal highlight
        ctx.fillStyle = '#ffccd5';
        ctx.fillRect(-1, -1, 2, 2);
      } else {
        // Golden Autumn Leaf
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

    // --- 4. Central Tree Trunk Segments (Image 2 Cedar Pillar) ---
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

    // --- 5. 3D Character (Crimson Shinobi / Equipped Skin) ---
    skinRenderer.drawPlayer(ctx, game.state, game.side, game.punch, game.overT, game.clock);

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
