import { CONFIG } from '../config.js';
import { storage } from '../storage.js';
import { audio } from '../audio.js';
import { Haptics } from '../haptics.js';
import { achievements } from '../services/achievements.js';
import { leaderboard } from '../services/leaderboard.js';

export class GameEngine {
  constructor(renderer, onStateChange) {
    this.renderer = renderer;
    this.onStateChange = onStateChange;

    this.state = 'menu'; // 'menu', 'play', 'over'
    window.__GAME_STATE__ = 'menu';

    this.segs = [];
    this.side = -1; // -1 = Left, 1 = Right
    this.score = 0;
    this.chops = 0;
    this.coinsThisRun = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;

    this.energy = 1;
    this.mult = 1;
    this.multT = 0;

    this.drop = 0;
    this.punch = 0;
    this.shake = 0;
    this.overT = 0;
    this.dispC = 0;
    this.clock = 0;

    this.chunks = [];
    this.chips = [];
    this.texts = [];

    this.lastTime = performance.now();
    this.bindInputs();
    this.reset();
    this.state = 'menu';
    window.__GAME_STATE__ = 'menu';
  }

  gen(prevB) {
    let b = 0;
    if (Math.random() < 0.55) {
      b = Math.random() < 0.5 ? -1 : 1;
      if (prevB && b === -prevB) b = 0; // Avoid impossible instant switches
    }
    let coin = false, time = false, magnet = false, bomb = false;
    if (b === 0) {
      const rand = Math.random();
      if (rand < 0.10) {
        coin = true; // 10% chance
      } else if (rand < 0.16) {
        time = true; // 6% chance Hourglass (+Time boost)
      } else if (rand < 0.22) {
        magnet = true; // 6% chance Coin Magnet
      } else if (rand < 0.27) {
        bomb = true; // 5% chance TNT Bomb Blast
      }
    }
    return { b, coin, time, magnet, bomb };
  }

  reset() {
    this.segs = [{ b: 0 }, { b: 0 }, { b: 0 }];
    while (this.segs.length < 14) {
      this.segs.push(this.gen(this.segs[this.segs.length - 1].b));
    }

    this.side = -1;
    this.score = 0;
    this.chops = 0;
    this.coinsThisRun = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.dispC = 0;

    this.energy = 1;
    this.mult = 1;
    this.multT = 0;
    this.drop = 0;
    this.punch = 0;
    this.shake = 0;

    this.chunks = [];
    this.chips = [];
    this.texts = [];

    this.state = 'play';
    window.__GAME_STATE__ = 'play';
    this.punch = 0;
    this.punchTotal = 0.18;
    this.punchHand = 0;
    this.attackType = 'punch';
    this.duckTimer = 0;
    this.dodgeCooldown = 0;
    this.jutsu = 0;
    this.jutsuActive = false;
    this.jutsuTimer = 0;
    this.slashes = [];
    this.level = 1;
    this.levelBanner = null;
    this.magnetTimer = 0;
    this.updateTouchBar();
    if (this.onStateChange) this.onStateChange(this.state);
  }

  die() {
    this.state = 'over';
    window.__GAME_STATE__ = 'over';
    this.shake = 16;
    this.overT = 0;
    this.updateTouchBar();

    audio.playGameOver();
    Haptics.defeat();

    // Record stats
    const runStats = {
      score: this.score,
      chops: this.chops,
      maxCombo: this.maxCombo,
      coinsCollected: this.coinsThisRun
    };

    storage.recordRun(runStats);
    achievements.checkAchievements(runStats);
    leaderboard.submitScore(this.score, this.chops, this.maxCombo);

    if (this.onStateChange) this.onStateChange(this.state, runStats);
  }

  act(s) {
    if (this.state !== 'play') return;

    this.side = s;

    // Check collision before chop
    if (this.segs[0].b === s) {
      this.die();
      return;
    }

    // Chop successful!
    const s0 = this.segs.shift();
    this.combo++;
    this.comboTimer = 1.1; // 1.1 seconds to keep combo alive
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;

    // 4 Action Moves Handling:
    // When chopping a TNT Bomb or on every 10x Combo Finisher -> FLYING KICK!
    // Otherwise -> STRICT 1-BY-1 ALTERNATING PUNCHES (Left -> Right -> Left -> Right)
    const isSpecialKick = s0.bomb || (this.combo % 10 === 0 && this.combo > 0);
    if (isSpecialKick) {
      this.attackType = 'kick';
      this.punch = 0.22;
      this.punchTotal = 0.22;
      audio.playKick();
      Haptics.kick();
    } else {
      this.attackType = 'punch';
      this.punch = 0.18;
      this.punchTotal = 0.18;
      this.punchHand = (this.punchHand || 0) + 1;
      audio.playChop(this.combo);
      Haptics.chop();
    }

    // Multiplier calculation with combo bonus
    const comboMult = this.combo >= 30 ? 3 : (this.combo >= 15 ? 2 : 1);
    const earnedPoints = (isSpecialKick && !s0.bomb ? 50 : 10) * this.mult * comboMult;
    this.score += earnedPoints;
    this.chops++;

    // Charge Katana Jutsu Rage Meter (+3.5% per normal chop, +8% on powerup blocks)
    const jutsuGain = (s0.bomb || s0.time || s0.magnet) ? 0.08 : 0.035;
    this.jutsu = Math.min(1.0, (this.jutsu || 0) + jutsuGain);
    this.updateTouchBar();

    if (this.combo % 10 === 0 && this.combo > 0) {
      audio.playComboChime(this.combo);
      Haptics.combo();
    }

    // Flying cut trunk chunk
    const { TX, SH, GY } = CONFIG.CANVAS;
    this.chunks.push({
      x: TX,
      y: GY - SH,
      vx: -s * (250 + Math.random() * 140),
      vy: -390,
      r: 0,
      vr: -s * (6 + Math.random() * 5),
      s: s0
    });

    // Wood chips splash
    for (let i = 0; i < 7; i++) {
      this.chips.push({
        x: TX,
        y: GY - SH / 2,
        vx: -s * Math.random() * 280 + (Math.random() - 0.5) * 90,
        vy: -Math.random() * 320,
        t: 0.65
      });
    }

    // Score Popup
    this.texts.push({
      x: TX + s * 70,
      y: GY - 90,
      t: 0.7,
      txt: '+' + earnedPoints,
      col: this.mult > 1 || comboMult > 1 ? '#ffd23f' : '#ffffff'
    });

    // 1. Time Boost Hourglass (+Time)
    if (s0.time) {
      this.energy = Math.min(1.0, this.energy + 0.45);
      audio.playTimeBoost();
      Haptics.timeBoost();
      this.texts.push({
        x: TX,
        y: GY - 145,
        t: 1.2,
        txt: '⏳ +TIME BOOST!',
        col: '#00f5d4'
      });
    }

    // 2. Coin Magnet (Pulls extra coins for 10s)
    if (s0.magnet) {
      this.magnetTimer = 10.0;
      audio.playMagnet();
      Haptics.magnet();
      this.texts.push({
        x: TX,
        y: GY - 145,
        t: 1.2,
        txt: '🧲 COIN MAGNET 10s!',
        col: '#00bbf9'
      });
    }

    // 3. TNT Bomb Blast (clears next 4 segments safely with explosion!)
    if (s0.bomb) {
      audio.playExplosion();
      Haptics.explosion();
      this.shake = 28;
      this.score += 200;
      this.chops += 4;
      this.texts.push({
        x: TX,
        y: GY - 160,
        t: 1.3,
        txt: '💣 5X TNT BLAST! +200',
        col: '#ff3366'
      });

      // Blast next 4 segments away safely
      const blastCount = Math.min(4, this.segs.length - 2);
      for (let bi = 0; bi < blastCount; bi++) {
        const blasted = this.segs.shift();
        const blastSide = (bi % 2 === 0 ? 1 : -1);
        this.chunks.push({
          x: TX,
          y: GY - SH * (bi + 2),
          vx: blastSide * (320 + Math.random() * 160),
          vy: -420 - Math.random() * 150,
          r: 0,
          vr: blastSide * (8 + Math.random() * 6),
          s: blasted
        });
        for (let j = 0; j < 6; j++) {
          this.chips.push({
            x: TX + (Math.random() - 0.5) * 40,
            y: GY - SH * (bi + 1),
            vx: (Math.random() - 0.5) * 450,
            vy: -Math.random() * 400,
            t: 0.8
          });
        }
        this.segs.push(this.gen(this.segs[this.segs.length - 1].b));
      }
    }

    // 4. Coin collected
    if (s0.coin) {
      this.mult = 2;
      this.multT = 8;
      const coinGain = this.magnetTimer > 0 ? 6 : 3;
      this.coinsThisRun += coinGain;
      storage.addCoins(coinGain);
      audio.playCoin();
      Haptics.coin();
      this.texts.push({
        x: TX,
        y: GY - 150,
        t: 1.1,
        txt: `+${coinGain} 🪙 ${this.magnetTimer > 0 ? '🧲 ' : ''}2X SPEED!`,
        col: '#ffd23f'
      });
    }

    // Add new segment
    this.segs.push(this.gen(this.segs[this.segs.length - 1].b));
    this.drop = SH;

    // Regain Energy
    this.energy = Math.min(1, this.energy + 0.04);

    // Instant collision check with newly dropped segment
    if (this.segs[0].b === s) {
      this.die();
    }
  }

  tap(x, y) {
    audio.init();
    if (this.state === 'menu') {
      this.reset();
      this.act(x < CONFIG.CANVAS.W / 2 ? -1 : 1);
      return;
    }
    if (this.state === 'over') {
      if (this.overT > 0.5) {
        this.reset();
      }
      return;
    }
    this.act(x < CONFIG.CANVAS.W / 2 ? -1 : 1);
  }

  dodge() {
    if (this.state !== 'play') return;
    if (this.dodgeCooldown > 0) return;

    this.duckTimer = 0.45;
    this.dodgeCooldown = 3.5;
    audio.playEvade();
    Haptics.dodge();

    const { TX, GY } = CONFIG.CANVAS;

    // Tactical ninja evade: if a branch on player's side is at the bottom, slice it away!
    if (this.segs[0].b === this.side) {
      const s0 = this.segs.shift();
      this.score += 100;
      this.chops++;
      this.combo++;
      this.shake = 10;
      audio.playReward();
      this.texts.push({
        x: TX + this.side * 60,
        y: GY - 140,
        t: 1.2,
        txt: '🥋 PERFECT EVADE! +100',
        col: '#00f5d4'
      });
      this.segs.push(this.gen(this.segs[this.segs.length - 1].b));
    } else {
      this.texts.push({
        x: TX + this.side * 60,
        y: GY - 120,
        t: 0.8,
        txt: '💨 EVADE!',
        col: '#a2d2ff'
      });
    }
  }

  katanaSlash() {
    if (this.state !== 'play' || (this.jutsu || 0) < 1.0 || this.jutsuActive) return;

    this.jutsu = 0;
    this.jutsuActive = true;
    this.jutsuTimer = 0.85;
    this.attackType = 'katana';
    this.energy = 1.0; // Refill survival energy bar to full!
    this.shake = 35;

    audio.playSwordUnsheath();
    Haptics.katanaSlash();

    const { TX, SH, GY } = CONFIG.CANVAS;

    // Obliterate 15 tree segments safely with hyper-speed katana slices!
    const sliceCount = Math.min(15, this.segs.length - 2);
    for (let i = 0; i < sliceCount; i++) {
      const sliced = this.segs.shift();
      const dir = (i % 2 === 0 ? 1 : -1);
      this.chunks.push({
        x: TX,
        y: GY - SH * (i + 1),
        vx: dir * (380 + Math.random() * 200),
        vy: -480 - Math.random() * 180,
        r: 0,
        vr: dir * (12 + Math.random() * 8),
        s: sliced
      });

      // Sparks & wood slice splinters
      for (let j = 0; j < 5; j++) {
        this.chips.push({
          x: TX + (Math.random() - 0.5) * 60,
          y: GY - SH * (i + 1),
          vx: (Math.random() - 0.5) * 500,
          vy: -Math.random() * 450,
          t: 0.9
        });
      }

      this.segs.push(this.gen(this.segs[this.segs.length - 1].b));
    }

    this.score += 500;
    this.chops += sliceCount;
    this.combo += sliceCount;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;

    // Screen Katana Slash Beams across the tree
    for (let k = 0; k < 7; k++) {
      this.slashes.push({
        x1: TX - 130 + Math.random() * 260,
        y1: GY - 360 + Math.random() * 260,
        x2: TX - 130 + Math.random() * 260,
        y2: GY - 80 + Math.random() * 100,
        t: 0.65 + Math.random() * 0.25,
        angle: (Math.random() - 0.5) * 0.8
      });
    }

    this.texts.push({
      x: TX,
      y: GY - 170,
      t: 1.5,
      txt: '⚔️ OMNI-SLASH JUTSU! +500',
      col: '#ffd23f'
    });

    this.levelBanner = {
      text: '⚔️ OMNI-SLASH JUTSU! ⚔️',
      sub: '15 TRUNKS OBLITERATED! +500 BONUS!',
      timer: 2.8
    };

    setTimeout(() => {
      audio.playSwordSlash();
    }, 180);

    this.updateTouchBar();
  }

  bindInputs() {
    const cv = this.renderer.cv;
    let startY = 0;

    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      startY = e.clientY;
      const r = cv.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * CONFIG.CANVAS.W;
      const y = ((e.clientY - r.top) / r.height) * CONFIG.CANVAS.H;
      this.tap(x, y);
    });

    cv.addEventListener('pointerup', (e) => {
      const diffY = e.clientY - startY;
      if (diffY > 45 && this.state === 'play') {
        this.dodge();
      }
    });

    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') this.tap(0, 100);
      else if (k === 'arrowright' || k === 'd') this.tap(CONFIG.CANVAS.W, 100);
      else if (k === 'arrowdown' || k === 's') this.dodge();
      else if (k === ' ' || k === 'w' || k === 'arrowup') this.katanaSlash();
    });

    // Dedicated Touch Action Buttons for Mobile
    const btnL = document.getElementById('touch-btn-left');
    const btnR = document.getElementById('touch-btn-right');
    const btnD = document.getElementById('touch-btn-dodge');
    const btnK = document.getElementById('touch-btn-katana');

    if (btnL) {
      btnL.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.tap(0, 100);
      });
    }
    if (btnR) {
      btnR.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.tap(CONFIG.CANVAS.W, 100);
      });
    }
    if (btnD) {
      btnD.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.dodge();
      });
    }
    if (btnK) {
      btnK.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.katanaSlash();
      });
    }

    this.updateTouchBar();
  }

  updateTouchBar() {
    const bar = document.getElementById('touch-controls');
    if (!bar) return;
    if (this.state === 'play') {
      bar.classList.remove('hidden');
    } else {
      bar.classList.add('hidden');
    }

    const btnK = document.getElementById('touch-btn-katana');
    if (btnK) {
      if ((this.jutsu || 0) >= 1.0) {
        btnK.classList.add('ready');
      } else {
        btnK.classList.remove('ready');
      }
    }
  }

  update(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.clock += dt;

    if (this.state === 'play') {
      // Katana Jutsu active timer
      if (this.jutsuActive) {
        this.jutsuTimer -= dt;
        if (this.jutsuTimer <= 0) {
          this.jutsuActive = false;
          this.jutsuTimer = 0;
          this.attackType = 'punch';
        }
      }

      // Decay sword slash visual rays
      if (this.slashes && this.slashes.length > 0) {
        this.slashes.forEach(sl => sl.t -= dt);
        this.slashes = this.slashes.filter(sl => sl.t > 0);
      }

      // Energy depletion increases with chops
      const drainRate = 0.12 + Math.min(this.chops, 220) * 0.0013;
      this.energy -= drainRate * dt;
      if (this.energy <= 0) {
        this.energy = 0;
        this.die();
      }

      // Combo timer countdown
      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) {
          this.combo = 0;
        }
      }

      // 2X multiplier timer
      if (this.mult > 1) {
        this.multT -= dt;
        if (this.multT <= 0) this.mult = 1;
      }

      // Magnet timer
      if (this.magnetTimer > 0) {
        this.magnetTimer -= dt;
        if (this.magnetTimer <= 0) this.magnetTimer = 0;
      }

      // Duck timer countdown
      if (this.duckTimer > 0) {
        this.duckTimer -= dt;
        if (this.duckTimer <= 0) this.duckTimer = 0;
      }

      // Dodge cooldown countdown
      if (this.dodgeCooldown > 0) {
        this.dodgeCooldown -= dt;
        if (this.dodgeCooldown <= 0) this.dodgeCooldown = 0;
      }

      // Level 2 Progression (3000+ score triggers Stage 2: Blood Moon Dojo!)
      if (this.score >= 3000 && this.level === 1) {
        this.level = 2;
        this.levelBanner = { text: '🔥 STAGE 2: BLOOD MOON DOJO! 🔥', sub: 'SCORE 3000+ REACHED!', timer: 4.0 };
        this.shake = 26;
        audio.playLevelUp();
        Haptics.levelUp();
      }

      // Level 3 Progression (6000+ score triggers Stage 3: Thunderstorm Dojo!)
      if (this.score >= 6000 && this.level === 2) {
        this.level = 3;
        this.levelBanner = { text: '⚡ STAGE 3: THUNDERSTORM DOJO! ⚡', sub: 'SCORE 6000+ GOD SHINOBI!', timer: 4.0 };
        this.shake = 32;
        audio.playLevelUp();
        Haptics.levelUp();
      }
    }

    if (this.levelBanner) {
      this.levelBanner.timer -= dt;
      if (this.levelBanner.timer <= 0) this.levelBanner = null;
    }

    if (this.state === 'over') {
      this.overT += dt;
    }

    // Animation dampening
    this.dispC += (this.chops - this.dispC) * Math.min(1, dt * 3.2);
    this.drop = Math.max(0, this.drop - dt * 540);
    this.punch = Math.max(0, this.punch - dt);
    this.shake = Math.max(0, this.shake - dt * 32);

    // Physical flying chunks
    const H = CONFIG.CANVAS.H;
    this.chunks.forEach(c => {
      c.vy += 1450 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.r += c.vr * dt;
    });
    this.chunks = this.chunks.filter(c => c.y < H + 120);

    // Wood chips
    this.chips.forEach(p => {
      p.vy += 1250 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.t -= dt;
    });
    this.chips = this.chips.filter(p => p.t > 0);

    // Text popups
    this.texts.forEach(t => {
      t.y -= 42 * dt;
      t.t -= dt;
    });
    this.texts = this.texts.filter(t => t.t > 0);

    // Weather Particles
    const W = CONFIG.CANVAS.W;
    this.renderer.particles.forEach(l => {
      l.y += l.vy * dt;
      l.x += Math.sin(this.clock * 1.5 + l.ph) * 25 * dt + 8 * dt;
      if (l.y > H + 10) {
        l.y = -10;
        l.x = Math.random() * W;
      }
    });

    // Render Canvas
    this.renderer.render(this);

    requestAnimationFrame((t) => this.update(t));
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.update(t));
  }
}
