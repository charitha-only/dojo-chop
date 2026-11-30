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

    // Pre-load all authentic character side sprites from roster
    this.characterSprites = {};
    CONFIG.SKINS.forEach(s => {
      if (s.sideSprite) {
        const img = new Image();
        img.src = s.sideSprite;
        this.characterSprites[s.id] = img;
      }
    });
  }

  drawPlayer(ctx, state, side, punch, overT, clock, punchHand = 0, punchTotal = 0.18, combo = 0, attackType = 'punch', duckTimer = 0) {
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
    const currentSkin = CONFIG.SKINS.find(s => s.id === skinId) || CONFIG.SKINS[0];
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
      this.drawShinobiActions(ctx, isAttacking, progress, punchHand, flash, clock, isDead, attackType, duckTimer);
    } else {
      this.drawCustomCharacter(ctx, currentSkin, isAttacking, progress, punchHand, flash, clock, isDead, attackType, duckTimer);
    }

    ctx.restore();
  }

  /**
   * Universal Character Renderer for the expanded Shinobi Roster (14 unique heroes)
   */
  drawCustomCharacter(ctx, skin, isAttacking, progress, punchHand, flash, clock, isDead, attackType, duckTimer) {
    ctx.save();

    if (flash) {
      ctx.filter = `brightness(200%) drop-shadow(0 0 10px ${skin.colors?.aura || '#ffd23f'})`;
    }

    const sprite = this.characterSprites[skin.id];

    // Dynamic Kinematic Extension (0 -> 1 snappy thrust, hold, recoil)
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

    // Dynamic forward thrust towards tree
    const lungeX = ext * (attackType === 'kick' ? 18 : 12);
    ctx.translate(lungeX, 0);

    // Elemental Ambient Glow
    ctx.save();
    ctx.shadowColor = skin.colors?.aura || '#ffd23f';
    ctx.shadowBlur = 10;

    // Draw Character Side Sprite
    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      const h = 86;
      const w = 86 * (sprite.naturalWidth / sprite.naturalHeight);

      if (isDead) {
        // Fall / Defeat rotation
        ctx.translate(-w * 0.4, 0);
        ctx.rotate(0.35);
        ctx.drawImage(sprite, -w / 2, -h * 0.75, w, h * 0.75);
      } else if (attackType === 'katana') {
      // Katana Omni-Slash Jutsu Stance
      const h = 88;
      const w = 88 * (243 / 263);
      ctx.drawImage(this.moves.kick, -w * 0.5, -h - 6, w, h);

      // Blazing Sword Slash Crescent Arc
      ctx.save();
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(w * 0.25, -h * 0.62, 44, -1.2, 1.2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(w * 0.25, -h * 0.62, 40, -1.0, 1.0);
      ctx.stroke();
      ctx.restore();

      this.drawPunchImpact(ctx, w * 0.52, -h * 0.62, 1.4, '#ffd23f');
    } else if (duckTimer > 0) {
        // Duck / Evade crouch
        ctx.scale(1.05, 0.75);
        ctx.drawImage(sprite, -w * 0.55, -h, w, h);

        // Evasion dash lines
        ctx.strokeStyle = skin.colors?.aura || '#00f5d4';
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 3; i++) {
          const trailY = -h * 0.3 - i * 14;
          ctx.beginPath();
          ctx.moveTo(-w - 12 - i * 8, trailY);
          ctx.lineTo(-w + 4, trailY);
          ctx.stroke();
        }
      } else if (attackType === 'katana') {
        // Legendary Katana Jutsu Stance & Blade Arc
        const h = 86;
        const w = 86 * (sprite.naturalWidth / sprite.naturalHeight);
        ctx.translate(14, -8);
        ctx.drawImage(sprite, -w * 0.5, -h, w, h);

        // Elemental Katana Crescent Arc
        ctx.save();
        ctx.strokeStyle = skin.colors?.spark || '#ffd23f';
        ctx.lineWidth = 4;
        ctx.shadowColor = skin.colors?.aura || '#ff4d6d';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(w * 0.35, -h * 0.6, 44, -1.2, 1.2);
        ctx.stroke();
        ctx.restore();

        this.drawPunchImpact(ctx, w * 0.5, -h * 0.6, 1.4, skin.colors?.aura || '#ffd23f');
      } else if (isAttacking && attackType === 'kick') {
        // Flying Kick angle
        const kickY = -ext * 14;
        ctx.translate(0, kickY);
        ctx.rotate(-ext * 0.22);
        ctx.drawImage(sprite, -w * 0.5, -h, w, h);

        // Elemental Kick Arc
        if (ext > 0.4) {
          ctx.save();
          ctx.strokeStyle = skin.colors?.aura || '#ffd23f';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(w * 0.3, -h * 0.65, 34, -0.6, 0.6);
          ctx.stroke();
          ctx.restore();
          this.drawPunchImpact(ctx, w * 0.45, -h * 0.65, ext * 1.3, skin.colors?.spark || '#ff3366');
        }
      } else if (isAttacking) {
        // Punch Lunge
        const armThrust = ext * 6;
        ctx.translate(armThrust, 0);
        ctx.drawImage(sprite, -w * 0.5, -h, w, h);

        // Elemental Fist Shockwave
        if (ext > 0.55) {
          this.drawPunchImpact(ctx, w * 0.42, -h * 0.66, ext, skin.colors?.aura || '#ffd23f');
        }
      } else {
        // Idle ready stance with breathing
        const breathX = 1 + Math.sin(clock * 5) * 0.015;
        const breathY = 1 - Math.sin(clock * 5) * 0.015;
        ctx.scale(breathX, breathY);
        ctx.drawImage(sprite, -w / 2, -h, w, h);

        // Elemental Foot Aura Sparks
        const auraColor = skin.colors?.aura || '#ffd23f';
        ctx.fillStyle = auraColor;
        for (let i = 0; i < 2; i++) {
          const sparkAngle = clock * 4 + i * Math.PI;
          const sx = Math.cos(sparkAngle) * (w * 0.35);
          const sy = -4 + Math.sin(sparkAngle) * 3;
          ctx.fillRect(sx, sy, 2.5, 2.5);
        }
      }
    } else {
      this.drawProceduralFallback(ctx, punch, flash, clock);
    }

    ctx.restore();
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
   * 4 Authentic Action Moves from User Design Sheet:
   * 1. LEFT PUNCH (Wam athin gahnawa): shinobi_punch_left.png (Odd normal taps)
   * 2. RIGHT PUNCH (Dakunu athin gahnawa): shinobi_punch_right.png (Even normal taps)
   * 3. DUCK / EVADE (Nawenawa): shinobi_duck.png (Down key, swipe down, or dodge button)
   * 4. KICK (Kik eka gahnawa): shinobi_kick.png (TNT Bomb chop or 10x Combo Finisher)
   * Idle: Neutral ready guard stance
   */
  drawShinobiActions(ctx, isAttacking, progress, punchHand, flash, clock, isDead, attackType = 'punch', duckTimer = 0) {
    ctx.save();

    if (flash) {
      ctx.filter = 'brightness(200%) drop-shadow(0 0 10px #ff4d6d)';
    }

    // Kinematic extension curve (0 -> 1 snappy thrust, hold, recoil)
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

    // Dynamic forward thrust towards tree
    const lungeX = ext * (attackType === 'kick' ? 16 : 10);
    ctx.translate(lungeX, 0);

    // Sunset Rim Lighting Glow
    ctx.save();
    ctx.shadowColor = 'rgba(255, 210, 63, 0.5)';
    ctx.shadowBlur = 8;

    if (isDead) {
      // Defeat / Fall posture (Duck Evade)
      if (this.moves.duck.complete) {
        const h = 65;
        const w = 65 * (201 / 245); // ~53px
        ctx.drawImage(this.moves.duck, -w * 0.7, -h, w, h);
      }
    } else if (attackType === 'katana') {
      // Katana Omni-Slash Jutsu Stance
      const h = 88;
      const w = 88 * (243 / 263);
      ctx.drawImage(this.moves.kick, -w * 0.5, -h - 6, w, h);

      // Blazing Sword Slash Crescent Arc
      ctx.save();
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(w * 0.25, -h * 0.62, 44, -1.2, 1.2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(w * 0.25, -h * 0.62, 40, -1.0, 1.0);
      ctx.stroke();
      ctx.restore();

      this.drawPunchImpact(ctx, w * 0.52, -h * 0.62, 1.4, '#ffd23f');
    } else if (duckTimer > 0) {
      // =========================================================
      // MOVE 3: DUCK / EVADE (Nawenawa)
      // =========================================================
      if (this.moves.duck.complete) {
        const h = 68;
        const w = 68 * (201 / 245); // ~56px
        ctx.drawImage(this.moves.duck, -w * 0.65, -h, w, h);

        // Ninja Speed Lines / Shadow Dash Trails
        ctx.strokeStyle = 'rgba(0, 245, 212, 0.6)';
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 3; i++) {
          const trailY = -h * 0.3 - i * 15;
          ctx.beginPath();
          ctx.moveTo(-w - 15 - i * 8, trailY);
          ctx.lineTo(-w + 5, trailY);
          ctx.stroke();
        }
      }
    } else if (isAttacking && attackType === 'kick' && this.moves.kick.complete) {
      // =========================================================
      // MOVE 4: FLYING KICK (Kik eka gahnawa)
      // =========================================================
      const h = 88;
      const w = 88 * (243 / 263); // ~81px
      const kickY = -ext * 12; // Airborne kick elevation
      ctx.drawImage(this.moves.kick, -w * 0.52, -h + kickY, w, h);

      // Dynamic Wind Swoosh Arc
      if (ext > 0.4) {
        ctx.save();
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(-w * 0.1, -h * 0.65 + kickY, 32, -0.6, 0.6);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-w * 0.1, -h * 0.65 + kickY, 36, -0.4, 0.5);
        ctx.stroke();
        ctx.restore();

        this.drawPunchImpact(ctx, w * 0.48, -h * 0.65 + kickY, ext * 1.3, '#ff3366');
      }
    } else if (isAttacking && (punchHand % 2 === 1) && this.moves.punchLeft.complete) {
      // =========================================================
      // MOVE 1: LEFT PUNCH (Wam athin gahnawa - Strict 1-by-1)
      // =========================================================
      const h = 84;
      const w = 84 * (231 / 310); // ~62px
      ctx.drawImage(this.moves.punchLeft, -w * 0.58, -h, w, h);

      if (ext > 0.6) {
        this.drawPunchImpact(ctx, w * 0.4, -h * 0.68, ext, '#ff4d6d');
      }
    } else if (isAttacking && (punchHand % 2 === 0) && this.moves.punchRight.complete) {
      // =========================================================
      // MOVE 2: RIGHT PUNCH (Dakunu athin gahnawa - Strict 1-by-1)
      // =========================================================
      const h = 84;
      const w = 84 * (231 / 312); // ~62px
      ctx.drawImage(this.moves.punchRight, -w * 0.58, -h, w, h);

      if (ext > 0.6) {
        this.drawPunchImpact(ctx, w * 0.4, -h * 0.68, ext, '#ffd23f');
      }
    } else {
      // =========================================================
      // IDLE STANCE: NEUTRAL READY GUARD FACING TREE
      // =========================================================
      if (this.moves.readyRight.complete) {
        const h = 86;
        const w = 86 * (121 / 518); // ~20px
        const breathX = 1 + Math.sin(clock * 5) * 0.02;
        const breathY = 1 - Math.sin(clock * 5) * 0.02;
        ctx.scale(breathX, breathY);
        ctx.drawImage(this.moves.readyRight, -w / 2, -h, w, h);

        // Wind flutter on headband scarf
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
