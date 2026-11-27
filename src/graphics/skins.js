import { CONFIG } from '../config.js';
import { storage } from '../storage.js';

export class SkinRenderer {
  constructor() {
    this.sprites = {
      side: new Image(),
      chop: new Image(),
      front: new Image(),
      kick: new Image()
    };
    this.sprites.side.src = 'assets/shinobi_side.png';
    this.sprites.chop.src = 'assets/shinobi_chop.png';
    this.sprites.front.src = 'assets/shinobi_front.png';
    this.sprites.kick.src = 'assets/shinobi_kick.png';

    this.loaded = false;
    let count = 0;
    const onLoad = () => {
      count++;
      if (count >= 2) this.loaded = true;
    };
    this.sprites.side.onload = onLoad;
    this.sprites.chop.onload = onLoad;
    this.sprites.front.onload = onLoad;
    this.sprites.kick.onload = onLoad;
  }

  drawPlayer(ctx, state, side, punch, overT, clock) {
    const { TX, TW, GY } = CONFIG.CANVAS;
    // Position adjacent to tree trunk
    const px = TX + side * (TW / 2 + 22);
    const facing = -side; // -1 if on right, 1 if on left (faces the tree trunk)

    ctx.save();
    ctx.translate(px, GY);
    ctx.scale(facing, 1);

    const skinId = storage.profile.equippedSkin || 'crimson_shinobi';
    const isShinobi = skinId === 'crimson_shinobi';
    const isDead = state === 'over';
    const flash = isDead && Math.floor(overT * 14) % 2 === 0;

    // 3D Idle Breathing Bob
    const idleY = state === 'play' ? Math.sin(clock * 6) * 2 : 0;
    const isAttacking = punch > 0;

    // 1. 3D Perspective Ground Shadow
    this.drawGroundShadow(ctx, isAttacking);

    ctx.translate(0, idleY);

    if (isShinobi && this.sprites.side.complete) {
      this.draw100PercentShinobi(ctx, isAttacking, flash, clock, isDead);
    } else {
      this.drawProceduralFallback(ctx, punch, flash, clock);
    }

    ctx.restore();
  }

  /**
   * 3D Soft Contact Shadow on Dojo Floor
   */
  drawGroundShadow(ctx, isAttacking) {
    ctx.save();
    const shadowW = isAttacking ? 36 : 24;
    const shadowH = 7.5;
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, shadowW);
    grad.addColorStop(0, 'rgba(10, 6, 18, 0.75)');
    grad.addColorStop(0.6, 'rgba(10, 6, 18, 0.35)');
    grad.addColorStop(1, 'rgba(10, 6, 18, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 1.5, shadowW, shadowH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * 100% EXACT Shinobi Striker rendering using the authentic Character Sheet artwork
   */
  draw100PercentShinobi(ctx, isAttacking, flash, clock, isDead) {
    ctx.save();

    if (flash) {
      ctx.filter = 'brightness(200%) drop-shadow(0 0 10px #ff4d6d)';
    }

    if (isAttacking && this.sprites.chop.complete) {
      // --- ATTACK / CHOP POSE (Exact Combat Stance from Character Sheet) ---
      // Original crop: 318x141 (Aspect: 2.25)
      const h = 68;
      const w = 68 * (318 / 141); // ~153px

      // Lunge slightly towards the tree trunk
      ctx.translate(12, -h + 2);

      // Sunset Rim Lighting Glow on the character
      ctx.save();
      ctx.shadowColor = 'rgba(255, 210, 63, 0.5)';
      ctx.shadowBlur = 8;
      ctx.drawImage(this.sprites.chop, -w * 0.35, 0, w, h);
      ctx.restore();

      // Gleaming Fiery Crescent Slash FX Arc
      ctx.save();
      ctx.shadowColor = '#ff3366';
      ctx.shadowBlur = 16;
      const slashGrad = ctx.createLinearGradient(0, 0, 60, -30);
      slashGrad.addColorStop(0, 'rgba(255, 51, 102, 0)');
      slashGrad.addColorStop(0.5, 'rgba(255, 77, 109, 0.95)');
      slashGrad.addColorStop(1, 'rgba(255, 210, 63, 1)');
      ctx.strokeStyle = slashGrad;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(32, 28, 36, -0.7, 0.7);
      ctx.stroke();

      // Sharp white inner cut line
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(32, 28, 36, -0.4, 0.4);
      ctx.stroke();
      ctx.restore();

    } else {
      // --- READY / IDLE POSE (Exact Side Profile with Katana & Scarf from Sheet) ---
      // Original crop: 121x518 (Aspect: 0.2335)
      const h = 88; // Standing height scaled naturally against the tree
      const w = 88 * (121 / 518); // ~20.5px

      // Subtle breathing scale
      const breathX = 1 + Math.sin(clock * 5) * 0.02;
      const breathY = 1 - Math.sin(clock * 5) * 0.02;
      ctx.scale(breathX, breathY);

      // Center horizontally on shadow
      const drawX = -w / 2;
      const drawY = -h;

      // Sunset Ambient Rim Glow
      ctx.save();
      ctx.shadowColor = 'rgba(255, 210, 63, 0.45)';
      ctx.shadowBlur = 6;
      ctx.drawImage(this.sprites.side, drawX, drawY, w, h);
      ctx.restore();

      // Subtle wind animation on scarf tail
      const wind = Math.sin(clock * 8);
      ctx.fillStyle = '#b52424';
      ctx.beginPath();
      ctx.ellipse(drawX - 2, drawY + 28 + wind * 2, 3, 5, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Procedural fallback if image is still loading
   */
  drawProceduralFallback(ctx, punch, flash, clock) {
    ctx.fillStyle = flash ? '#ffffff' : '#272b38';
    ctx.fillRect(-10, -32, 20, 24);
    ctx.fillStyle = '#a72633';
    ctx.fillRect(-10, -14, 20, 4);
    ctx.fillStyle = '#f2c08f';
    ctx.fillRect(-8, -46, 16, 14);
    ctx.fillStyle = '#1e2438';
    ctx.fillRect(-9, -46, 18, 5);
    ctx.fillStyle = '#15161e';
    ctx.fillRect(-10, -52, 20, 7);
  }
}

export const skinRenderer = new SkinRenderer();
