import { CONFIG } from '../config.js';
import { storage } from '../storage.js';

export class SkinRenderer {
  constructor() {
    this.moves = {
      punchLeft: new Image(),
      punchRight: new Image(),
      duck: new Image(),
      kick: new Image(),
      readyRight: new Image()
    };
    this.moves.punchLeft.src = 'assets/shinobi_punch_left.png';
    this.moves.punchRight.src = 'assets/shinobi_punch_right.png';
    this.moves.duck.src = 'assets/shinobi_duck.png';
    this.moves.kick.src = 'assets/shinobi_kick.png';
    this.moves.readyRight.src = 'assets/shinobi_ready_right.png';

    this.loaded = false;
    let count = 0;
    const onLoad = () => {
      count++;
      if (count >= 3) this.loaded = true;
    };
    this.moves.punchLeft.onload = onLoad;
    this.moves.punchRight.onload = onLoad;
    this.moves.duck.onload = onLoad;
    this.moves.kick.onload = onLoad;
    this.moves.readyRight.onload = onLoad;
  }

  drawPlayer(ctx, state, side, punch, overT, clock, punchHand = 0, punchTotal = 0.18, combo = 0) {
    const { TX, TW, GY } = CONFIG.CANVAS;
    // Position adjacent to tree trunk
    const px = TX + side * (TW / 2 + 20);

    // All sprites face RIGHT by default.
    // When on left (side = -1): facing = -(-1) = 1 (scale 1: faces RIGHT towards tree).
    // When on right (side = 1): facing = -(1) = -1 (scale -1: faces LEFT towards tree).
    const facing = -side;

    ctx.save();
    ctx.translate(px, GY);
    ctx.scale(facing, 1);

    const skinId = storage.profile.equippedSkin || 'crimson_shinobi';
    const isShinobi = skinId === 'crimson_shinobi';
    const isDead = state === 'over';
    const flash = isDead && Math.floor(overT * 14) % 2 === 0;

    // 3D Idle Breathing Bob
    const idleY = state === 'play' ? Math.sin(clock * 6) * 1.8 : 0;
    const isAttacking = punch > 0;

    // Calculate punch animation progress (0.0 -> 1.0)
    const progress = isAttacking ? Math.min(1, Math.max(0, 1 - (punch / (punchTotal || 0.18)))) : 0;

    // 1. 3D Perspective Ground Shadow
    this.drawGroundShadow(ctx, isAttacking);

    ctx.translate(0, idleY);

    if (isShinobi) {
      this.drawAlternatingPunches(ctx, isAttacking, progress, punchHand, flash, clock, isDead);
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
    const shadowW = isAttacking ? 38 : 24;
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
   * Strict 1-by-1 alternating punches:
   * Tap 1: LEFT PUNCH (Wam athin gahnawa)
   * Tap 2: RIGHT PUNCH (Dakunu athin gahnawa)
   * Tap 3: LEFT PUNCH
   * Tap 4: RIGHT PUNCH
   * Idle: Authentic ready stance facing the tree
   */
  drawAlternatingPunches(ctx, isAttacking, progress, punchHand, flash, clock, isDead) {
    ctx.save();

    if (flash) {
      ctx.filter = 'brightness(200%) drop-shadow(0 0 10px #ff4d6d)';
    }

    // Strict 1-by-1 alternation between Left Hand and Right Hand on every tap!
    const isLeftPunch = isAttacking && (punchHand % 2 === 1);
    const isRightPunch = isAttacking && (punchHand % 2 === 0);

    // Punch kinematic extension curve (0 -> 1 snappy thrust, hold, recoil)
    let ext = 0;
    if (isAttacking) {
      if (progress < 0.32) {
        ext = Math.sin((progress / 0.32) * (Math.PI / 2));
      } else if (progress < 0.6) {
        ext = 1.0;
      } else {
        const rec = (progress - 0.6) / 0.4;
        ext = Math.cos(rec * (Math.PI / 2));
      }
    }

    // Dynamic lunge forward towards the tree trunk
    const lungeX = ext * 10;
    ctx.translate(lungeX, 0);

    // Sunset Rim Lighting Glow
    ctx.save();
    ctx.shadowColor = 'rgba(255, 210, 63, 0.5)';
    ctx.shadowBlur = 8;

    if (isDead) {
      // Defeat / Duck posture
      if (this.moves.duck.complete) {
        const h = 65;
        const w = 65 * (201 / 245); // ~53px
        ctx.drawImage(this.moves.duck, -w * 0.7, -h, w, h);
      }
    } else if (isLeftPunch && this.moves.punchLeft.complete) {
      // =========================================================
      // TAP 1, 3, 5... : LEFT PUNCH (Wam athin gahnawa)
      // =========================================================
      const h = 84;
      const w = 84 * (231 / 310); // ~62px
      ctx.drawImage(this.moves.punchLeft, -w * 0.58, -h, w, h);

      // Explosive Impact blast at left fist contact on tree
      if (ext > 0.6) {
        this.drawPunchImpact(ctx, w * 0.4, -h * 0.68, ext, '#ff4d6d');
      }

    } else if (isRightPunch && this.moves.punchRight.complete) {
      // =========================================================
      // TAP 2, 4, 6... : RIGHT PUNCH (Dakunu athin gahnawa)
      // =========================================================
      const h = 84;
      const w = 84 * (231 / 312); // ~62px
      ctx.drawImage(this.moves.punchRight, -w * 0.58, -h, w, h);

      // Explosive Impact blast at right fist contact on tree
      if (ext > 0.6) {
        this.drawPunchImpact(ctx, w * 0.4, -h * 0.68, ext, '#ffd23f');
      }

    } else {
      // =========================================================
      // IDLE STANCE: NEUTRAL READY GUARD FACING THE TREE
      // =========================================================
      if (this.moves.readyRight.complete) {
        const h = 86;
        const w = 86 * (121 / 518); // ~20px
        const breathX = 1 + Math.sin(clock * 5) * 0.02;
        const breathY = 1 - Math.sin(clock * 5) * 0.02;
        ctx.scale(breathX, breathY);
        ctx.drawImage(this.moves.readyRight, -w / 2, -h, w, h);

        // Subtle wind flutter on scarf
        const wind = Math.sin(clock * 8);
        ctx.fillStyle = '#b52424';
        ctx.beginPath();
        ctx.ellipse(-w / 2 + 2, -h + 28 + wind * 2, 3, 5, -0.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.moves.punchLeft.complete) {
        const h = 84;
        const w = 84 * (231 / 310);
        ctx.drawImage(this.moves.punchLeft, -w * 0.58, -h, w, h);
      }
    }

    ctx.restore();
    ctx.restore();
  }

  /**
   * Explosive Punch Impact Shockwave at point of contact on the wood trunk
   */
  drawPunchImpact(ctx, impactX, impactY, intensity, color = '#ffd23f') {
    ctx.save();
    ctx.translate(impactX, impactY);

    // 1. Kinetic Shockwave Ring
    ctx.shadowColor = color;
    ctx.shadowBlur = 16;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 16 * intensity, -1.3, 1.3);
    ctx.stroke();

    // 2. Inner White Impact Blast
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10 * intensity, -0.9, 0.9);
    ctx.stroke();

    // 3. Impact Speed Radiating Lines (driving straight into the tree)
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    [-0.6, -0.3, 0, 0.3, 0.6].forEach(angle => {
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 6, Math.sin(angle) * 6);
      ctx.lineTo(Math.cos(angle) * (22 * intensity), Math.sin(angle) * (22 * intensity));
      ctx.stroke();
    });

    // 4. Central Knuckle Flare
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();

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
