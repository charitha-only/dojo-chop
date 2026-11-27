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

    // Responsive setup
    this.resize();
    window.addEventListener('resize', () => this.resize());

    // Ambient stars & weather particles
    this.stars = Array.from({ length: 45 }, () => ({
      x: Math.random() * this.W,
      y: Math.random() * 330,
      r: Math.random() * 1.5 + 0.5
    }));

    this.particles = Array.from({ length: 24 }, () => ({
      x: Math.random() * this.W,
      y: Math.random() * this.H,
      vy: 25 + Math.random() * 35,
      ph: Math.random() * 6,
      s: 2 + Math.random() * 4,
      rot: Math.random() * 6.28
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

  drawTorii(cx, base, h, w, col) {
    const p = w * 0.09;
    this.ctx.fillStyle = col;
    this.ctx.fillRect(cx - w / 2 + w * 0.08, base - h, p, h);
    this.ctx.fillRect(cx + w / 2 - w * 0.08 - p, base - h, p, h);
    this.ctx.fillRect(cx - w * 0.56, base - h - p * 0.9, w * 1.12, p * 0.5);
    this.ctx.fillRect(cx - w * 0.5, base - h - p * 0.2, w, p * 1.1);
    this.ctx.fillRect(cx - w * 0.36, base - h * 0.74, w * 0.72, p * 0.7);
  }

  drawBonsai(x, y, s, col) {
    this.ctx.fillStyle = col;
    this.ctx.fillRect(x - 4 * s, y - 70 * s, 8 * s, 70 * s);
    [[0, -78, 46, 16], [-26, -62, 30, 12], [28, -92, 28, 11]].forEach(e => {
      this.ctx.beginPath();
      this.ctx.ellipse(x + e[0] * s, y + e[1] * s, e[2] * s, e[3] * s, 0, 0, 7);
      this.ctx.fill();
    });
  }

  drawBamboo(x, y, h, w, col) {
    this.ctx.fillStyle = col;
    const segs = 6;
    const segH = h / segs;
    for (let i = 0; i < segs; i++) {
      const sy = y - (i + 1) * segH;
      this.ctx.fillRect(x - w / 2, sy + 2, w, segH - 3);
      // Ring joint
      this.ctx.fillRect(x - w / 2 - 2, sy + segH - 2, w + 4, 3);
    }
  }

  drawSegment(y, seg) {
    const x = this.TX - this.TW / 2;
    // Main trunk wood
    this.ctx.fillStyle = '#a8602a';
    this.ctx.fillRect(x, y, this.TW, this.SH - 1);
    // Highlight bark strip
    this.ctx.fillStyle = '#c47a38';
    this.ctx.fillRect(x + 6, y, 8, this.SH - 1);
    // Shadow bark strip
    this.ctx.fillStyle = '#7d4519';
    this.ctx.fillRect(x + this.TW - 10, y, 6, this.SH - 1);
    // Trunk joint line
    this.ctx.fillStyle = '#6a3a14';
    this.ctx.fillRect(x, y + this.SH - 3, this.TW, 3);

    // Branch
    if (seg.b) {
      const bx = seg.b < 0 ? x - 64 : x + this.TW;
      this.ctx.fillStyle = '#8a5224';
      this.ctx.fillRect(bx, y + this.SH / 2 - 8, 64, 14);
      this.ctx.fillStyle = '#b27236';
      this.ctx.fillRect(bx, y + this.SH / 2 - 8, 64, 4);

      // Leaves on branch tip
      this.ctx.fillStyle = '#4d7a3a';
      const ex = seg.b < 0 ? bx + 4 : bx + 60;
      this.ctx.beginPath();
      this.ctx.arc(ex, y + this.SH / 2 - 2, 12, 0, 7);
      this.ctx.fill();
    }

    // 2X Coin badge
    if (seg.coin) {
      this.ctx.save();
      this.ctx.fillStyle = '#ffd23f';
      this.ctx.beginPath();
      this.ctx.arc(this.TX, y + this.SH / 2, 16, 0, 7);
      this.ctx.fill();
      this.ctx.strokeStyle = '#b8860b';
      this.ctx.lineWidth = 2.5;
      this.ctx.stroke();

      this.ctx.fillStyle = '#7a4f00';
      this.ctx.font = 'bold 13px ' + this.FONT;
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText('2X', this.TX, y + this.SH / 2 + 1);
      this.ctx.restore();
    }
  }

  drawText(t, x, y, size, col = '#ffffff', align = 'center') {
    this.ctx.font = 'bold ' + size + 'px ' + this.FONT;
    this.ctx.textAlign = align;
    this.ctx.textBaseline = 'middle';
    this.ctx.lineWidth = Math.max(3, size / 7);
    this.ctx.strokeStyle = 'rgba(20, 10, 30, 0.75)';
    this.ctx.lineJoin = 'round';
    this.ctx.strokeText(t, x, y);
    this.ctx.fillStyle = col;
    this.ctx.fillText(t, x, y);
  }

  render(game) {
    const { ctx, W, H, GY, SH, TX } = this;
    ctx.setTransform(2, 0, 0, 2, 0, 0);

    // Map & Palette
    const mapId = storage.profile.equippedMap || 'shrine';
    const mapDef = CONFIG.MAPS.find(m => m.id === mapId) || CONFIG.MAPS[0];
    const K = mapDef.palette;

    const n = Math.min(game.dispC / 160, 1);
    const c = Math.min(game.dispC, 160);
    const i = Math.min(Math.floor(c / 40), 3);
    const k = (c - K[i][0]) / 40;

    ctx.save();
    // Screen shake
    if (game.shake > 0.5) {
      ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    }

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, GY);
    sky.addColorStop(0, this.mixColors(K[i][1], K[i + 1][1], k));
    sky.addColorStop(1, this.mixColors(K[i][2], K[i + 1][2], k));
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    // Night stars
    if (game.dispC > 100) {
      ctx.fillStyle = 'rgba(255, 255, 255, ' + Math.min(1, (game.dispC - 100) / 50) * 0.85 + ')';
      this.stars.forEach(s => ctx.fillRect(s.x, s.y, s.r, s.r));
    }

    // Sun / Moon celestial body
    ctx.fillStyle = this.mixColors('#fff3b0', '#f4f1ff', n);
    ctx.beginPath();
    ctx.arc(250, 160 + c * 1.5, 48, 0, 7);
    ctx.fill();

    // Drifting clouds
    ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.85 - n * 0.7) + ')';
    [[60, 120, 34], [100, 110, 26], [300, 200, 30], [330, 190, 22]].forEach(o => {
      ctx.beginPath();
      ctx.ellipse(o[0] + Math.sin(game.clock * 0.2 + o[0]) * 10, o[1], o[2] * 1.6, o[2] * 0.5, 0, 0, 7);
      ctx.fill();
    });

    // Scenery depending on Map
    const farC = this.mixColors(mapDef.farColor, '#2a1840', n);
    const nearC = this.mixColors(mapDef.nearColor, '#1c102b', n);
    const groundC = this.mixColors(mapDef.groundColor, '#120c1a', n);

    if (mapDef.id === 'bamboo_grove') {
      this.drawBamboo(50, GY, 220, 14, farC);
      this.drawBamboo(310, GY, 220, 14, farC);
      this.drawBamboo(85, GY, 160, 11, nearC);
      this.drawBamboo(280, GY, 180, 12, nearC);
    } else {
      this.drawTorii(48, GY, 130, 95, farC);
      this.drawTorii(312, GY, 130, 95, farC);
      this.drawTorii(TX, GY, 250, 240, nearC);
      this.drawBonsai(40, GY, 1.1, nearC);
      this.drawBonsai(330, GY, 1.3, nearC);
    }

    // Ground platform
    ctx.fillStyle = groundC;
    ctx.fillRect(0, GY, W, H - GY);
    ctx.fillStyle = this.mixColors('#7a5340', '#2a1d38', n);
    ctx.fillRect(0, GY, W, 6);

    // Falling weather particles (Leaves / Petals / Embers / Fireflies)
    this.particles.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (mapDef.particles === 'sakura') {
        ctx.fillStyle = '#ff758f';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.s * 1.4, p.s * 0.8, p.rot + game.clock, 0, 7);
        ctx.fill();
      } else if (mapDef.particles === 'fireflies') {
        ctx.fillStyle = 'rgba(116, 198, 157, ' + (0.5 + Math.sin(game.clock * 4 + p.ph) * 0.4) + ')';
        ctx.beginPath();
        ctx.arc(0, 0, p.s * 0.8, 0, 7);
        ctx.fill();
      } else if (mapDef.particles === 'embers') {
        ctx.fillStyle = 'rgba(255, 183, 3, ' + (0.6 + Math.sin(game.clock * 5 + p.ph) * 0.3) + ')';
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
      } else {
        ctx.fillStyle = this.mixColors('#a6403a', '#0d0a1a', n);
        ctx.fillRect(0, 0, p.s, p.s * 0.6);
      }
      ctx.restore();
    });

    // Tree Segments
    game.segs.forEach((s, idx) => {
      const y = GY - (idx + 1) * SH - game.drop;
      if (y > -SH && y < GY) this.drawSegment(y, s);
    });

    // Flying Cut Chunks
    game.chunks.forEach(ch => {
      ctx.save();
      ctx.translate(ch.x, ch.y + SH / 2);
      ctx.rotate(ch.r);
      ctx.translate(-TX, -SH / 2);
      this.drawSegment(0, ch.s);
      ctx.restore();
    });

    // Wood chips
    ctx.fillStyle = '#c98a4a';
    game.chips.forEach(p => ctx.fillRect(p.x, p.y, 5, 5));

    // Player
    skinRenderer.drawPlayer(ctx, game.state, game.side, game.punch, game.overT, game.clock);

    // Floating Texts
    game.texts.forEach(t => {
      ctx.globalAlpha = Math.min(1, t.t * 2);
      this.drawText(t.txt, t.x, t.y, 22, t.col);
      ctx.globalAlpha = 1;
    });

    ctx.restore();

    // In-game HUD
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

    // Background bar
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(42, 16, 170, 14);
    // Dynamic energy fill
    ctx.fillStyle = this.mixColors('#e03a2f', '#ffd23f', game.energy);
    ctx.fillRect(44, 18, 166 * game.energy, 10);

    // Active 2X multiplier banner
    if (game.mult > 1) {
      this.drawText('2X  ' + Math.ceil(game.multT) + 's', 260, 23, 16, '#ffd23f');
    }

    // Score & Chops Counter
    this.drawText(String(game.score), W / 2, 75, 44, '#ffffff');
    this.drawText('CHOPS ' + game.chops, W / 2, 105, 14, '#ffd23f');

    // Combo Counter
    if (game.combo >= 3) {
      const comboColor = game.combo >= 20 ? '#ff4d6d' : (game.combo >= 10 ? '#ffd23f' : '#00f5d4');
      const comboText = `${game.combo}x COMBO!`;
      this.drawText(comboText, W / 2, 132, 18, comboColor);
    }
  }
}
