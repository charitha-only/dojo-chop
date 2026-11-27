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

  drawPlayer(ctx, state, side, punch, overT, clock, punchHand = 0, punchTotal = 0.18) {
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
    const idleY = state === 'play' ? Math.sin(clock * 6) * 1.8 : 0;
    const isAttacking = punch > 0;

    // Calculate punch animation progress (0.0 -> 1.0)
    const progress = isAttacking ? Math.min(1, Math.max(0, 1 - (punch / (punchTotal || 0.18)))) : 0;

    // 1. 3D Perspective Ground Shadow
    this.drawGroundShadow(ctx, isAttacking);

    ctx.translate(0, idleY);

    if (isShinobi && this.sprites.side.complete) {
      this.draw100PercentShinobi(ctx, isAttacking, progress, punchHand, flash, clock, isDead);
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
   * Renders the authentic Shinobi with DYNAMIC REALISTIC HAND PUNCHES & KINEMATICS
   */
  draw100PercentShinobi(ctx, isAttacking, progress, punchHand, flash, clock, isDead) {
    ctx.save();

    if (flash) {
      ctx.filter = 'brightness(200%) drop-shadow(0 0 10px #ff4d6d)';
    }

    const h = 88; // Standing height scaled naturally against the tree
    const w = 88 * (121 / 518); // ~20.5px
    const drawX = -w / 2;
    const drawY = -h;

    // Punch kinematic extension curve (0 -> 1 snappy thrust, brief hold, smooth recoil)
    let punchExt = 0;
    if (isAttacking) {
      if (progress < 0.32) {
        punchExt = Math.sin((progress / 0.32) * (Math.PI / 2)); // Snappy forward thrust
      } else if (progress < 0.6) {
        punchExt = 1.0; // Peak impact contact hold
      } else {
        const rec = (progress - 0.6) / 0.4;
        punchExt = Math.cos(rec * (Math.PI / 2)); // Smooth recoil back
      }
    }

    // Body lunges slightly forward during punch
    const lungeX = punchExt * 7;
    ctx.translate(lungeX, 0);

    // 1. Draw Authentic Base Body (Side Profile from character sheet)
    ctx.save();
    ctx.shadowColor = 'rgba(255, 210, 63, 0.45)';
    ctx.shadowBlur = 6;
    ctx.drawImage(this.sprites.side, drawX, drawY, w, h);
    ctx.restore();

    // 2. Animated Scarf Tail (Reacts to punch inertia)
    const wind = isAttacking ? -punchExt * 16 : Math.sin(clock * 8) * 4;
    ctx.fillStyle = '#b52424';
    ctx.beginPath();
    ctx.moveTo(drawX - 2, drawY + 28);
    ctx.quadraticCurveTo(drawX - 12 + wind * 0.5, drawY + 26, drawX - 22 + wind, drawY + 22 + wind * 0.3);
    ctx.lineTo(drawX - 18 + wind, drawY + 30 + wind * 0.3);
    ctx.quadraticCurveTo(drawX - 10, drawY + 32, drawX - 2, drawY + 34);
    ctx.fill();

    // 3. REALISTIC DYNAMIC MARTIAL ARTS HANDS & ARMS ANIMATION
    // Shoulder anchor point on torso
    const shX = drawX + w * 0.55;
    const shY = drawY + h * 0.41; // Approx y: -52

    const isRightFist = punchHand % 2 === 1;

    if (isAttacking) {
      // --- ATTACK PUNCHING MOTION ---
      if (isRightFist) {
        // Strike A: RIGHT STRAIGHT PUNCH (Front fist drives forward into the trunk)
        // Rear hand chambers tightly to hip/ribs in karate Hikite
        this.drawArm(ctx, shX - 4, shY + 2, shX - 6, shY + 12, shX - 4, shY + 14, false); // Rear arm at hip
        // Lead arm snaps forward into the wood trunk!
        const leadElbowX = shX + 12 + punchExt * 6;
        const leadElbowY = shY + 1;
        const leadFistX = shX + 16 + punchExt * 24; // Reaches right to the tree trunk!
        const leadFistY = shY - 1;
        this.drawArm(ctx, shX + 2, shY, leadElbowX, leadElbowY, leadFistX, leadFistY, true);

        // Impact Shockwave at Fist Contact Point
        if (punchExt > 0.65) {
          this.drawPunchImpact(ctx, leadFistX + 4, leadFistY, punchExt);
        }

      } else {
        // Strike B: LEFT POWER CROSS / KARATE CHOP (Rear arm whips forward, lead arm pulls to chest)
        // Lead arm in chest guard
        this.drawArm(ctx, shX + 2, shY + 2, shX + 6, shY + 9, shX + 8, shY + 5, true);
        // Rear arm drives forward over the chest into the tree trunk!
        const crossElbowX = shX + 10 + punchExt * 8;
        const crossElbowY = shY - 2;
        const crossFistX = shX + 16 + punchExt * 26; // Snaps directly into the tree!
        const crossFistY = shY - 4;
        this.drawArm(ctx, shX - 2, shY - 1, crossElbowX, crossElbowY, crossFistX, crossFistY, false);

        // Impact Shockwave at Fist Contact Point
        if (punchExt > 0.65) {
          this.drawPunchImpact(ctx, crossFistX + 4, crossFistY, punchExt);
        }
      }

    } else {
      // --- IDLE COMBAT READY GUARD (Hands poised in martial arts Kamae) ---
      const guardBob = Math.sin(clock * 6) * 1.5;

      // Rear Arm (Left hand in defensive guard near jaw)
      const rearElbowX = shX + 2;
      const rearElbowY = shY + 8 + guardBob * 0.5;
      const rearFistX = shX + 7;
      const rearFistY = shY + 2 + guardBob;
      this.drawArm(ctx, shX - 3, shY, rearElbowX, rearElbowY, rearFistX, rearFistY, false);

      // Lead Arm (Right hand poised forward in open-hand/karate chop guard)
      const leadElbowX = shX + 6;
      const leadElbowY = shY + 6 + guardBob * 0.5;
      const leadFistX = shX + 14;
      const leadFistY = shY + 3 + guardBob;
      this.drawArm(ctx, shX + 2, shY, leadElbowX, leadElbowY, leadFistX, leadFistY, true);
    }

    ctx.restore();
  }

  /**
   * Draws a complete kinematic martial arts arm (Shoulder -> Bicep -> Wrapped Forearm -> Fist)
   */
  drawArm(ctx, sX, sY, eX, eY, fX, fY, isLead) {
    ctx.save();

    // 1. Sleeveless Navy Gi Shoulder Cap
    ctx.fillStyle = '#1e2434';
    ctx.beginPath();
    ctx.arc(sX, sY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // 2. Muscular Upper Arm (Bicep/Tricep)
    const bicepGrad = ctx.createLinearGradient(sX, sY, eX, eY);
    bicepGrad.addColorStop(0, '#e8a87c');
    bicepGrad.addColorStop(0.5, '#f5cba7');
    bicepGrad.addColorStop(1, '#df9460');
    ctx.strokeStyle = bicepGrad;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sX, sY);
    ctx.lineTo(eX, eY);
    ctx.stroke();

    // 3. Forearm with Gray Ninja Bandages (matching Character Sheet)
    const wrapGrad = ctx.createLinearGradient(eX, eY, fX, fY);
    wrapGrad.addColorStop(0, '#8d99ae');
    wrapGrad.addColorStop(0.5, '#edf2f4');
    wrapGrad.addColorStop(1, '#6c757d');
    ctx.strokeStyle = wrapGrad;
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(eX, eY);
    ctx.lineTo(fX, fY);
    ctx.stroke();

    // Bandage wrap creases (rings)
    const midX = (eX + fX) / 2;
    const midY = (eY + fY) / 2;
    ctx.strokeStyle = '#3d4454';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(midX - 1.5, midY - 2.5);
    ctx.lineTo(midX + 1.5, midY + 2.5);
    ctx.stroke();

    // 4. Clenched Striking Fist (Dark fingerless glove + metal knuckle plate)
    ctx.fillStyle = '#161924';
    ctx.beginPath();
    ctx.arc(fX, fY, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Metallic Knuckle Plate (Silver gleam)
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(fX - 1.5, fY - 2.5, 3.2, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(fX - 0.5, fY - 2, 1.2, 4); // Specular highlight

    // Bare knuckles/fingers gripping
    ctx.fillStyle = '#f5cba7';
    ctx.fillRect(fX + 1.2, fY - 1.8, 1.8, 3.6);

    ctx.restore();
  }

  /**
   * Explosive Punch Impact Shockwave at the point of fist contact on the wood trunk
   */
  drawPunchImpact(ctx, impactX, impactY, intensity) {
    ctx.save();
    ctx.translate(impactX, impactY);

    // 1. Golden Kinetic Shockwave Ring
    ctx.shadowColor = '#ffd23f';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = `rgba(255, 210, 63, ${intensity * 0.95})`;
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

    // 3. High-Speed Fist Impact Radiating Lines (driving straight into the tree)
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 2;
    [-0.6, -0.3, 0, 0.3, 0.6].forEach(angle => {
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 6, Math.sin(angle) * 6);
      ctx.lineTo(Math.cos(angle) * (20 * intensity), Math.sin(angle) * (20 * intensity));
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
