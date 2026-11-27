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
    const px = TX + side * (TW / 2 + 20);
    // facing = side: when on left (side = -1) scale(-1, 1) flips sprite to face RIGHT (towards tree).
    // when on right (side = 1) scale(1, 1) keeps sprite facing LEFT (towards tree).
    const facing = side;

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
   * 100% EXACT Shinobi Striker rendering with BARE-HAND MARTIAL PUNCH / KARATE CHOP
   */
  draw100PercentShinobi(ctx, isAttacking, flash, clock, isDead) {
    ctx.save();

    if (flash) {
      ctx.filter = 'brightness(200%) drop-shadow(0 0 10px #ff4d6d)';
    }

    const h = 88; // Standing height scaled naturally against the tree
    const w = 88 * (121 / 518); // ~20.5px
    const drawX = -w / 2;
    const drawY = -h;

    if (isAttacking) {
      // --- POWERFUL HAND PUNCH / MARTIAL KARATE CHOP ATTACK ---
      // 1. Lunge forward towards the tree trunk with kinetic momentum
      ctx.translate(14, 2);

      // Draw the authentic Side Profile Shinobi lunging forward
      ctx.save();
      ctx.shadowColor = 'rgba(255, 210, 63, 0.5)';
      ctx.shadowBlur = 8;
      ctx.drawImage(this.sprites.side, drawX, drawY, w, h);
      ctx.restore();

      // Scarf blowing violently backward from the punch force
      ctx.fillStyle = '#b52424';
      ctx.beginPath();
      ctx.moveTo(drawX - 4, drawY + 28);
      ctx.quadraticCurveTo(drawX - 22, drawY + 24, drawX - 34, drawY + 20);
      ctx.lineTo(drawX - 30, drawY + 30);
      ctx.quadraticCurveTo(drawX - 18, drawY + 32, drawX - 4, drawY + 34);
      ctx.fill();

      // --- 2. EXTENDED PUNCHING ARM (Muscular Bare Arm + Bandaged Fist Strike) ---
      const shoulderX = drawX + w * 0.75;
      const shoulderY = drawY + h * 0.42;
      const fistX = shoulderX + 32; // Fist connects right on the tree trunk!
      const fistY = shoulderY - 2;

      ctx.save();
      // Bare Upper Bicep
      const bicepGrad = ctx.createLinearGradient(shoulderX, shoulderY, shoulderX + 12, shoulderY);
      bicepGrad.addColorStop(0, '#e8a87c');
      bicepGrad.addColorStop(0.5, '#f5cba7');
      bicepGrad.addColorStop(1, '#ffdfba');
      ctx.fillStyle = bicepGrad;
      ctx.beginPath();
      ctx.ellipse(shoulderX + 6, shoulderY, 7, 4.5, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Bandaged Forearm (Gray Wraps matching Character Sheet)
      const wrapGrad = ctx.createLinearGradient(shoulderX + 10, shoulderY - 5, shoulderX + 24, shoulderY + 5);
      wrapGrad.addColorStop(0, '#8d99ae');
      wrapGrad.addColorStop(0.5, '#edf2f4');
      wrapGrad.addColorStop(1, '#6c757d');
      ctx.fillStyle = wrapGrad;
      ctx.fillRect(shoulderX + 10, shoulderY - 4.5, 14, 9);

      // Wrap creases
      ctx.strokeStyle = '#4a5568';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(shoulderX + 14, shoulderY - 4.5); ctx.lineTo(shoulderX + 14, shoulderY + 4.5);
      ctx.moveTo(shoulderX + 19, shoulderY - 4.5); ctx.lineTo(shoulderX + 19, shoulderY + 4.5);
      ctx.stroke();

      // Clenched Striking Fist (Dark fingerless glove with metal hand-guard plate)
      ctx.fillStyle = '#1a1d29';
      ctx.beginPath();
      ctx.roundRect(shoulderX + 22, shoulderY - 5.5, 11, 10.5, 2.5);
      ctx.fill();

      // Metallic hand-guard plate on knuckles
      ctx.fillStyle = '#adb5bd';
      ctx.fillRect(shoulderX + 24, shoulderY - 4.5, 5, 8.5);
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(shoulderX + 24, shoulderY - 4.5, 2, 8.5); // Specular gleam

      // Bare finger joints gripping
      ctx.fillStyle = '#f5cba7';
      ctx.fillRect(shoulderX + 31, shoulderY - 4, 3, 7.5);
      ctx.restore();

      // --- 3. POWERFUL HAND PUNCH IMPACT BLAST (AT FIST CONTACT POINT) ---
      ctx.save();
      ctx.translate(fistX + 4, fistY);

      // Punch Kinetic Shockwave Ring
      ctx.shadowColor = '#ffd23f';
      ctx.shadowBlur = 18;
      ctx.strokeStyle = 'rgba(255, 210, 63, 0.95)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 16, -1.2, 1.2);
      ctx.stroke();

      // Inner White Impact Flash
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 10, -0.9, 0.9);
      ctx.stroke();

      // Fist Punch Speed Impact Lines (radiating into the tree)
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 2;
      [ -0.7, -0.35, 0, 0.35, 0.7 ].forEach(angle => {
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * 8, Math.sin(angle) * 8);
        ctx.lineTo(Math.cos(angle) * 22, Math.sin(angle) * 22);
        ctx.stroke();
      });

      // Knuckle Impact Center Flare
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

    } else {
      // --- READY / IDLE POSE (Exact Side Profile with Katana & Scarf from Sheet) ---
      // Subtle breathing scale
      const breathX = 1 + Math.sin(clock * 5) * 0.02;
      const breathY = 1 - Math.sin(clock * 5) * 0.02;
      ctx.scale(breathX, breathY);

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
