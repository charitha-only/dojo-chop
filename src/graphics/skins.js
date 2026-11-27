import { CONFIG } from '../config.js';
import { storage } from '../storage.js';

export class SkinRenderer {
  drawPlayer(ctx, state, side, punch, overT, clock) {
    const { TX, TW, GY } = CONFIG.CANVAS;
    const px = TX + side * (TW / 2 + 22);
    const facing = -side;

    ctx.save();
    ctx.translate(px, GY);
    ctx.scale(facing, 1);

    const skinId = storage.profile.equippedSkin || 'crimson_shinobi';
    const skinDef = CONFIG.SKINS.find(s => s.id === skinId) || CONFIG.SKINS[0];
    const { colors } = skinDef;

    const isDead = state === 'over';
    const flash = isDead && Math.floor(overT * 14) % 2 === 0;

    // Idle breathing bob
    const idleY = state === 'play' ? Math.sin(clock * 6) * 1.5 : 0;
    ctx.translate(0, idleY);

    if (skinDef.id === 'crimson_shinobi') {
      this.drawCrimsonShinobi(ctx, punch, flash, clock, isDead);
    } else {
      this.drawGenericSkin(ctx, skinDef, punch, flash, clock, isDead);
    }

    ctx.restore();
  }

  /**
   * High-detail renderer for the Crimson Shinobi character
   */
  drawCrimsonShinobi(ctx, punch, flash, clock, isDead) {
    const isAttacking = punch > 0;
    const wind = Math.sin(clock * 8);
    const heavyWind = isAttacking ? 1.6 : 1.0;

    // --- 1. Back-Mounted Katana (in scabbard) ---
    ctx.save();
    ctx.rotate(-0.35);
    // Scabbard
    ctx.fillStyle = flash ? '#ffffff' : '#141416';
    ctx.fillRect(-12, -34, 5, 30);
    // Metal fittings
    ctx.fillStyle = '#8a8d96';
    ctx.fillRect(-12, -33, 5, 2);
    ctx.fillRect(-12, -7, 5, 2);
    // Circular Guard (Tsuba)
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(-15, -36, 11, 2.5);
    // Hilt / Tsuka
    ctx.fillStyle = '#1e2433';
    ctx.fillRect(-11, -47, 4, 11);
    // Diamond hilt wraps (gold/gray accent)
    ctx.fillStyle = '#d00000';
    ctx.fillRect(-10, -45, 2, 2);
    ctx.fillRect(-10, -41, 2, 2);
    ctx.restore();

    // --- 2. Flowing Crimson Scarf (Behind Body) ---
    ctx.save();
    const scarfFlowX = isAttacking ? -38 - Math.abs(wind) * 12 : -22 - wind * 8;
    const scarfFlowY = -24 + wind * 4;

    ctx.fillStyle = flash ? '#ffffff' : '#9b111e';
    ctx.beginPath();
    ctx.moveTo(-6, -26);
    ctx.quadraticCurveTo(-14, -28 + wind * 3, scarfFlowX * 0.6, scarfFlowY);
    ctx.quadraticCurveTo(scarfFlowX * 0.8, scarfFlowY + 4, scarfFlowX, scarfFlowY - 2);
    // Tattered scarf edge
    ctx.lineTo(scarfFlowX + 4, scarfFlowY + 5);
    ctx.lineTo(scarfFlowX - 2, scarfFlowY + 9);
    ctx.quadraticCurveTo(-12, -20, -5, -21);
    ctx.closePath();
    ctx.fill();

    // Second inner scarf trail (layered)
    ctx.fillStyle = flash ? '#ffffff' : '#b52424';
    ctx.beginPath();
    ctx.moveTo(-5, -24);
    ctx.quadraticCurveTo(-16, -23 + wind * 2, scarfFlowX * 0.85, scarfFlowY + 6);
    ctx.lineTo(scarfFlowX * 0.85 - 4, scarfFlowY + 11);
    ctx.quadraticCurveTo(-10, -18, -4, -20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // --- 3. Headband Ribbons (trailing cloth) ---
    ctx.save();
    ctx.fillStyle = flash ? '#ffffff' : '#1e2438';
    const ribbonX = isAttacking ? -26 : -16 - wind * 4;
    ctx.beginPath();
    ctx.moveTo(-9, -42);
    ctx.quadraticCurveTo(-14, -43 + wind * 2, ribbonX, -40 + wind * 3);
    ctx.lineTo(ribbonX + 2, -37 + wind * 3);
    ctx.quadraticCurveTo(-12, -39, -9, -38);
    ctx.fill();
    ctx.restore();

    // --- 4. Legs, Pants & Tabi Boots ---
    // Dark Navy Shinobi Pants (Baggy)
    ctx.fillStyle = flash ? '#ffffff' : '#1e2230';
    ctx.fillRect(-10, -12, 20, 11);
    // Leg separation
    ctx.fillStyle = '#141724';
    ctx.fillRect(-1, -12, 2, 7);

    // Shin Guards / Gaiters
    ctx.fillStyle = flash ? '#ffffff' : '#141724';
    ctx.fillRect(-9, -5, 8, 4);
    ctx.fillRect(1, -5, 8, 4);

    // Shinobi Tabi Sandals (Split toe + sole)
    ctx.fillStyle = '#0f1118';
    ctx.fillRect(-9, -2, 8, 3);
    ctx.fillRect(1, -2, 8, 3);
    // Tabi split & strap
    ctx.fillStyle = '#3a2e2b';
    ctx.fillRect(-9, 0, 8, 1);
    ctx.fillRect(1, 0, 8, 1);

    // --- 5. Torso & Sleeveless Tunic ---
    // Dark Navy Gi / Vest
    ctx.fillStyle = flash ? '#ffffff' : '#272b38';
    ctx.fillRect(-10, -27, 20, 16);

    // V-Neck fishnet undershirt cutout
    ctx.fillStyle = '#161922';
    ctx.beginPath();
    ctx.moveTo(-4, -27);
    ctx.lineTo(0, -21);
    ctx.lineTo(4, -27);
    ctx.closePath();
    ctx.fill();
    // Mesh grid lines
    ctx.strokeStyle = '#2d3345';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3, -25); ctx.lineTo(1, -23);
    ctx.moveTo(3, -25); ctx.lineTo(-1, -23);
    ctx.stroke();

    // --- 6. Crimson Tied Sash (Obi) with Hanging Ties ---
    ctx.fillStyle = flash ? '#ffffff' : '#a72633';
    ctx.fillRect(-11, -15, 22, 5);
    // Hanging sash ribbons in front
    ctx.fillStyle = '#b52424';
    ctx.fillRect(-2, -10, 4, 9);
    ctx.fillRect(3, -11, 3.5, 7);

    // --- 7. Crimson Cowl (Neck Wrap) ---
    ctx.fillStyle = flash ? '#ffffff' : '#9b111e';
    ctx.beginPath();
    ctx.ellipse(0, -26, 12, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cowl fold highlight
    ctx.fillStyle = '#c12938';
    ctx.beginPath();
    ctx.ellipse(1, -27, 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // --- 8. Head, Face & Anime Hair ---
    // Skin Tone Face
    ctx.fillStyle = '#f2c08f';
    ctx.fillRect(-9, -43, 18, 16);
    // Chin taper
    ctx.beginPath();
    ctx.moveTo(-9, -32);
    ctx.lineTo(0, -27);
    ctx.lineTo(9, -32);
    ctx.fill();

    // Anime Eye & Eyebrow
    ctx.fillStyle = '#1a1824';
    ctx.fillRect(2, -36, 4, 3); // Eyebrow
    ctx.fillStyle = '#0d0d12';
    ctx.fillRect(3, -33, 3, 3); // Pupil
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4, -34, 1.5, 1.5); // Eye glint

    // Shinobi Headband
    ctx.fillStyle = '#1e2438';
    ctx.fillRect(-10, -42, 20, 6);
    // Metal Plate (Hitai-ate)
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(-3, -42, 12, 5);
    ctx.fillStyle = '#dee2e6';
    ctx.fillRect(-2, -41, 10, 1); // Shiny reflection
    // Center Ninja Crest (Leaf Spiral dot)
    ctx.fillStyle = '#1e2438';
    ctx.fillRect(2, -40, 2, 2);

    // Spiky Black Anime Hair (Detailed spikes)
    ctx.fillStyle = '#15161e';
    ctx.beginPath();
    ctx.moveTo(-11, -40);
    ctx.lineTo(-14, -46); // Left spike 1
    ctx.lineTo(-10, -45);
    ctx.lineTo(-11, -54); // Top-left high spike
    ctx.lineTo(-5, -48);
    ctx.lineTo(-2, -56); // Crown center spike
    ctx.lineTo(3, -48);
    ctx.lineTo(7, -55);  // Top-right spike
    ctx.lineTo(7, -46);
    ctx.lineTo(12, -49); // Front bangs spike
    ctx.lineTo(9, -41);
    ctx.lineTo(8, -37);
    ctx.lineTo(-10, -37);
    ctx.closePath();
    ctx.fill();

    // Hair highlights
    ctx.fillStyle = '#2b2d3d';
    ctx.fillRect(-4, -51, 3, 5);
    ctx.fillRect(2, -50, 2, 4);

    // --- 9. Arms & Chopping Action ---
    if (isAttacking) {
      // Forward Lunging Slash Pose
      // Bare upper arm
      ctx.fillStyle = '#f2c08f';
      ctx.fillRect(8, -25, 8, 7);

      // Bandaged Forearm
      ctx.fillStyle = '#adb5bd';
      ctx.fillRect(16, -26, 9, 8);
      // Dark glove
      ctx.fillStyle = '#1f2438';
      ctx.fillRect(25, -26, 6, 7);

      // Weapon: Gleaming Katana / Kunai Slash
      ctx.save();
      ctx.shadowColor = '#ff4d6d';
      ctx.shadowBlur = 14;

      // Blade Body
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(28, -30, 28, 4);
      // Blade Edge Tip
      ctx.beginPath();
      ctx.moveTo(56, -30);
      ctx.lineTo(63, -28);
      ctx.lineTo(56, -26);
      ctx.closePath();
      ctx.fill();

      // Blade spine shadow
      ctx.fillStyle = '#ced4da';
      ctx.fillRect(28, -28, 28, 1.5);
      ctx.restore();

      // Dynamic Crescent Slash Aura
      ctx.strokeStyle = '#ff4d6d';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(32, -28, 30, -0.65, 0.65);
      ctx.stroke();

      // Inner white slash speed line
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(32, -28, 30, -0.4, 0.4);
      ctx.stroke();
    } else {
      // Ready Martial Stance
      // Bare upper shoulder
      ctx.fillStyle = '#f2c08f';
      ctx.fillRect(6, -24, 6, 5);

      // Forearm with bandaging wraps
      ctx.fillStyle = '#adb5bd';
      ctx.fillRect(7, -19, 6, 5);

      // Dark fingerless ninja glove
      ctx.fillStyle = '#1f2438';
      ctx.fillRect(7, -14, 6, 4);
    }
  }

  /**
   * Generic skin renderer for other skins
   */
  drawGenericSkin(ctx, skinDef, punch, flash, clock, isDead) {
    const { colors } = skinDef;

    // Legs / Hakama Pants
    ctx.fillStyle = flash ? '#ffffff' : (skinDef.id === 'cyber_blade' ? '#120f24' : '#111116');
    ctx.fillRect(-9, -10, 18, 10);
    // Sandals / Boots
    ctx.fillStyle = skinDef.id === 'golden_shogun' ? '#ffd23f' : '#222';
    ctx.fillRect(-9, -2, 8, 2);
    ctx.fillRect(1, -2, 8, 2);

    // Torso / Kimono
    ctx.fillStyle = flash ? '#ffffff' : colors.robe;
    ctx.fillRect(-10, -26, 20, 16);

    // Obi / Belt
    ctx.fillStyle = colors.belt;
    ctx.fillRect(-10, -14, 20, 4);

    // Head / Face
    if (skinDef.id === 'shadow_ninja') {
      ctx.fillStyle = '#1c1b24';
      ctx.fillRect(-10, -44, 20, 18);
      ctx.fillStyle = '#f2c08f';
      ctx.fillRect(-7, -38, 14, 6);
      ctx.fillStyle = '#9b5de5';
      ctx.fillRect(2, -37, 3, 3);
    } else if (skinDef.id === 'cyber_blade') {
      ctx.fillStyle = '#161226';
      ctx.fillRect(-10, -44, 20, 18);
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(-9, -38, 18, 6);
      ctx.shadowColor = '#00f5d4';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, -37, 7, 4);
      ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = '#f2c08f';
      ctx.fillRect(-10, -44, 20, 18);

      // Hair
      ctx.fillStyle = skinDef.id === 'sakura_monk' ? '#ffccd5' : '#16121c';
      ctx.fillRect(-11, -48, 22, 8);
      ctx.fillRect(-11, -44, 5, 10);
      ctx.fillStyle = '#111';
      ctx.fillRect(4, -38, 3, 3);

      // Headband / Crest
      ctx.fillStyle = colors.accent;
      ctx.fillRect(-11, -45, 22, 3);
      if (skinDef.id === 'golden_shogun') {
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.moveTo(-6, -48);
        ctx.lineTo(-2, -56);
        ctx.lineTo(2, -48);
        ctx.fill();
      }
    }

    // Arm & Katana
    if (punch > 0) {
      ctx.fillStyle = colors.robe;
      ctx.fillRect(8, -24, 12, 7);
      ctx.fillStyle = '#f2c08f';
      ctx.fillRect(20, -24, 8, 7);

      ctx.save();
      ctx.shadowColor = colors.glow;
      ctx.shadowBlur = 10;
      ctx.fillStyle = colors.blade;
      ctx.fillRect(24, -28, 24, 4);
      ctx.beginPath();
      ctx.moveTo(48, -28);
      ctx.lineTo(54, -26);
      ctx.lineTo(48, -24);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = colors.glow;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(28, -26, 26, -0.6, 0.6);
      ctx.stroke();
    } else {
      ctx.fillStyle = colors.robe;
      ctx.fillRect(6, -24, 6, 6);
      ctx.fillStyle = '#f2c08f';
      ctx.fillRect(6, -18, 6, 6);

      ctx.fillStyle = colors.accent;
      ctx.fillRect(-14, -18, 6, 4);
      ctx.fillStyle = colors.blade;
      ctx.fillRect(-18, -17, 4, 2);
    }
  }
}

export const skinRenderer = new SkinRenderer();
