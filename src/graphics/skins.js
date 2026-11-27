import { CONFIG } from '../config.js';
import { storage } from '../storage.js';

export class SkinRenderer {
  drawPlayer(ctx, state, side, punch, overT, clock) {
    const { TX, TW, GY } = CONFIG.CANVAS;
    const px = TX + side * (TW / 2 + 24);
    const facing = -side;

    ctx.save();
    ctx.translate(px, GY);
    ctx.scale(facing, 1);

    const skinId = storage.profile.equippedSkin || 'crimson_shinobi';
    const skinDef = CONFIG.SKINS.find(s => s.id === skinId) || CONFIG.SKINS[0];

    const isDead = state === 'over';
    const flash = isDead && Math.floor(overT * 14) % 2 === 0;

    // 3D Idle Breathing Bob
    const idleY = state === 'play' ? Math.sin(clock * 5) * 1.8 : 0;
    const breathScaleX = state === 'play' ? 1 + Math.sin(clock * 5) * 0.02 : 1;
    const breathScaleY = state === 'play' ? 1 - Math.sin(clock * 5) * 0.02 : 1;

    // 1. 3D Cast Ground Shadow (Perspective Ellipse)
    this.drawGroundShadow(ctx, punch, idleY);

    ctx.translate(0, idleY);
    ctx.scale(breathScaleX, breathScaleY);

    if (skinDef.id === 'crimson_shinobi') {
      this.draw3DShinobi(ctx, punch, flash, clock, isDead);
    } else {
      this.drawGenericSkin(ctx, skinDef, punch, flash, clock, isDead);
    }

    ctx.restore();
  }

  /**
   * 3D Soft Ambient Ground Shadow
   */
  drawGroundShadow(ctx, punch, idleY) {
    ctx.save();
    const shadowW = punch > 0 ? 32 : 24;
    const shadowH = 7;
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, shadowW);
    grad.addColorStop(0, 'rgba(10, 6, 18, 0.75)');
    grad.addColorStop(0.6, 'rgba(10, 6, 18, 0.35)');
    grad.addColorStop(1, 'rgba(10, 6, 18, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 2, shadowW, shadowH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Volumetric 3D Shaded Shinobi Striker matching the user's Character Sheet
   */
  draw3DShinobi(ctx, punch, flash, clock, isDead) {
    const isAttacking = punch > 0;
    const wind = Math.sin(clock * 7);

    // --- 1. 3D Back-Mounted Katana (in scabbard) ---
    ctx.save();
    ctx.rotate(-0.38);
    // Scabbard 3D cylindrical gradient
    const scabbardGrad = ctx.createLinearGradient(-13, 0, -8, 0);
    scabbardGrad.addColorStop(0, '#0a0a0d');
    scabbardGrad.addColorStop(0.5, '#20222a');
    scabbardGrad.addColorStop(1, '#0e0f14');
    ctx.fillStyle = flash ? '#ffffff' : scabbardGrad;
    ctx.fillRect(-13, -36, 5.5, 32);

    // Metallic Scabbard Fittings (Silver Lockets)
    const metalGrad = ctx.createLinearGradient(-13, 0, -7.5, 0);
    metalGrad.addColorStop(0, '#6c757d');
    metalGrad.addColorStop(0.5, '#f8f9fa');
    metalGrad.addColorStop(1, '#495057');
    ctx.fillStyle = flash ? '#ffffff' : metalGrad;
    ctx.fillRect(-13, -35, 5.5, 2.5);
    ctx.fillRect(-13, -8, 5.5, 2);

    // 3D Circular Guard (Tsuba disc in perspective)
    ctx.fillStyle = flash ? '#ffffff' : '#adb5bd';
    ctx.beginPath();
    ctx.ellipse(-10.5, -38, 6.5, 2.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#343a40';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 3D Hilt / Tsuka with Diamond Ito Braiding
    const hiltGrad = ctx.createLinearGradient(-12.5, 0, -8.5, 0);
    hiltGrad.addColorStop(0, '#10141f');
    hiltGrad.addColorStop(0.6, '#2a334a');
    hiltGrad.addColorStop(1, '#141824');
    ctx.fillStyle = flash ? '#ffffff' : hiltGrad;
    ctx.fillRect(-12.5, -50, 4.5, 12);

    // Crimson diamond hilt wraps
    ctx.fillStyle = '#a72633';
    [-48, -44, -40].forEach(hy => {
      ctx.beginPath();
      ctx.moveTo(-10.5, hy);
      ctx.lineTo(-9, hy + 1.5);
      ctx.lineTo(-10.5, hy + 3);
      ctx.lineTo(-12, hy + 1.5);
      ctx.fill();
    });
    ctx.restore();

    // --- 2. 3D Flowing Crimson Scarf Tails (Dynamic Wave Physics) ---
    ctx.save();
    const trailX1 = isAttacking ? -42 - Math.abs(wind) * 14 : -24 - wind * 9;
    const trailY1 = -24 + wind * 4;
    const trailX2 = trailX1 * 0.85 - 3;
    const trailY2 = trailY1 + 7;

    // Back Scarf Layer (Deep Shadow)
    ctx.fillStyle = flash ? '#ffffff' : '#6f0d15';
    ctx.beginPath();
    ctx.moveTo(-6, -26);
    ctx.quadraticCurveTo(-18, -30 + wind * 3, trailX1, trailY1);
    ctx.lineTo(trailX1 + 4, trailY1 + 5);
    ctx.lineTo(trailX1 - 2, trailY1 + 10);
    ctx.quadraticCurveTo(-14, -20, -5, -20);
    ctx.fill();

    // Front Scarf Layer with 3D Sun Rim Gradient
    const scarf3D = ctx.createLinearGradient(-25, -30, trailX1, trailY1);
    scarf3D.addColorStop(0, '#c12938');
    scarf3D.addColorStop(0.5, '#a72633');
    scarf3D.addColorStop(1, '#ff6b6b'); // Sun rim highlight
    ctx.fillStyle = flash ? '#ffffff' : scarf3D;
    ctx.beginPath();
    ctx.moveTo(-5, -24);
    ctx.quadraticCurveTo(-16, -23 + wind * 2, trailX2, trailY2);
    ctx.lineTo(trailX2 - 4, trailY2 + 10);
    ctx.quadraticCurveTo(-10, -17, -4, -19);
    ctx.fill();
    ctx.restore();

    // --- 3. 3D Headband Ribbons ---
    ctx.save();
    const ribX = isAttacking ? -28 : -18 - wind * 5;
    const ribY = -40 + wind * 3;
    ctx.fillStyle = flash ? '#ffffff' : '#141826';
    ctx.beginPath();
    ctx.moveTo(-9, -43);
    ctx.quadraticCurveTo(-15, -45 + wind * 2, ribX, ribY);
    ctx.lineTo(ribX + 2, ribY + 4);
    ctx.quadraticCurveTo(-12, -39, -9, -38);
    ctx.fill();
    ctx.restore();

    // --- 4. 3D Shinobi Legs & Tabi Sandals ---
    // Left Leg (Back Leg - in shadow)
    const legShadow = ctx.createLinearGradient(-10, -12, 0, 0);
    legShadow.addColorStop(0, '#13151f');
    legShadow.addColorStop(1, '#1b1e2c');
    ctx.fillStyle = flash ? '#ffffff' : legShadow;
    ctx.fillRect(-10, -13, 9, 8);

    // Right Leg (Front Leg - with 3D cylinder volume)
    const legFront = ctx.createLinearGradient(0, -12, 10, 0);
    legFront.addColorStop(0, '#1c202e');
    legFront.addColorStop(0.5, '#2e344a'); // Midtone highlight
    legFront.addColorStop(1, '#141722');
    ctx.fillStyle = flash ? '#ffffff' : legFront;
    ctx.fillRect(0, -13, 10, 8);

    // 3D Shin Wraps / Dark Gaiters
    ctx.fillStyle = flash ? '#ffffff' : '#141724';
    ctx.fillRect(-9, -6, 8, 5);
    ctx.fillRect(1, -6, 8, 5);
    // Gaiter fold line
    ctx.fillStyle = '#2b2f42';
    ctx.fillRect(-9, -4, 8, 1);
    ctx.fillRect(1, -4, 8, 1);

    // 3D Tabi Boots (Split-toe + leather sole edge)
    ctx.fillStyle = '#0c0e14';
    ctx.fillRect(-9, -2, 8, 3);
    ctx.fillRect(1, -2, 8, 3);
    // Leather sole rim
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(-9, 0.5, 8, 1.2);
    ctx.fillRect(1, 0.5, 8, 1.2);
    // Split toe separator
    ctx.fillStyle = '#1e2230';
    ctx.fillRect(4.5, -2, 1, 3);

    // --- 5. 3D Torso (Sleeveless Dark Gi with 3D Cylindrical Volume) ---
    const torsoGrad = ctx.createLinearGradient(-11, -28, 11, -28);
    torsoGrad.addColorStop(0, '#181b26'); // Back shadow
    torsoGrad.addColorStop(0.4, '#2d3345'); // Front volume
    torsoGrad.addColorStop(0.8, '#3d455d'); // Sun-facing chest
    torsoGrad.addColorStop(1, '#1b1e29'); // Silhouette edge
    ctx.fillStyle = flash ? '#ffffff' : torsoGrad;
    ctx.fillRect(-11, -28, 22, 16);

    // V-Neck Fishnet Undershirt with depth
    ctx.fillStyle = '#10121a';
    ctx.beginPath();
    ctx.moveTo(-5, -28);
    ctx.lineTo(0, -20);
    ctx.lineTo(5, -28);
    ctx.closePath();
    ctx.fill();
    // Inner mesh crosshatch
    ctx.strokeStyle = '#383e54';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-4, -26); ctx.lineTo(1, -22);
    ctx.moveTo(4, -26); ctx.lineTo(-1, -22);
    ctx.stroke();

    // Vest lapel seams (3D Gi folds)
    ctx.strokeStyle = '#181b26';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -28); ctx.lineTo(-1, -15);
    ctx.stroke();

    // --- 6. 3D Crimson Sash (Obi) with Hanging Ties ---
    const obiGrad = ctx.createLinearGradient(0, -16, 0, -11);
    obiGrad.addColorStop(0, '#c12938');
    obiGrad.addColorStop(0.6, '#a72633');
    obiGrad.addColorStop(1, '#6f0d15'); // Bottom crease shadow
    ctx.fillStyle = flash ? '#ffffff' : obiGrad;
    ctx.fillRect(-12, -16, 24, 5.5);

    // 3D Knot Center
    ctx.fillStyle = '#d00000';
    ctx.beginPath();
    ctx.ellipse(1, -13.5, 3.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dangling Sash Ribbons with 3D gradient
    const ribbonGrad = ctx.createLinearGradient(-2, -11, 4, -11);
    ribbonGrad.addColorStop(0, '#9b111e');
    ribbonGrad.addColorStop(0.5, '#c12938');
    ribbonGrad.addColorStop(1, '#7f0a14');
    ctx.fillStyle = flash ? '#ffffff' : ribbonGrad;
    ctx.fillRect(-1.5, -11, 4, 10);
    ctx.fillRect(3.5, -12, 3.5, 8);

    // --- 7. 3D Crimson Cowl (Thick Rounded Scarf around Neck) ---
    // Deep cowl shadow underneath
    ctx.fillStyle = '#5c080e';
    ctx.beginPath();
    ctx.ellipse(0, -24.5, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3D Volumetric Torus Cowl
    const cowlGrad = ctx.createRadialGradient(0, -27, 2, 0, -27, 13);
    cowlGrad.addColorStop(0, '#d90429'); // Highlight fold
    cowlGrad.addColorStop(0.5, '#a72633'); // Mid red
    cowlGrad.addColorStop(1, '#6f0d15'); // Edge occlusion
    ctx.fillStyle = flash ? '#ffffff' : cowlGrad;
    ctx.beginPath();
    ctx.ellipse(0, -26.5, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Inner cowl crease
    ctx.strokeStyle = '#4d050a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -26, 8, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // --- 8. 3D Head, Face & Anime Features ---
    // Volumetric Face Shading
    const faceGrad = ctx.createLinearGradient(-9, -44, 9, -28);
    faceGrad.addColorStop(0, '#e8a87c'); // Shadow jaw
    faceGrad.addColorStop(0.5, '#f5cba7'); // Skin midtone
    faceGrad.addColorStop(1, '#ffdfba'); // Sun lit cheek
    ctx.fillStyle = faceGrad;
    ctx.fillRect(-9, -43, 18, 15);
    // Tapered anime chin
    ctx.beginPath();
    ctx.moveTo(-9, -32);
    ctx.lineTo(0, -27.5);
    ctx.lineTo(9, -32);
    ctx.fill();

    // Anime Eye & Determined Brow
    ctx.fillStyle = '#1a1824';
    ctx.fillRect(1, -36.5, 5, 2.5); // Eyebrow
    ctx.fillStyle = '#0d0d12';
    ctx.fillRect(2.5, -34, 3.5, 3.5); // Eye Iris
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4, -34, 1.8, 1.8); // Specular eye reflection

    // --- 9. 3D Curved Shinobi Headband with Metallic Specular ---
    ctx.fillStyle = '#161a29';
    ctx.fillRect(-10.5, -43, 21, 6.5);

    // Chrome Metal Plate (Hitai-ate) with 3D Specular Sheen
    const plateGrad = ctx.createLinearGradient(-4, -43, 8, -37);
    plateGrad.addColorStop(0, '#6c757d');
    plateGrad.addColorStop(0.3, '#f8f9fa'); // Chrome highlight streak
    plateGrad.addColorStop(0.6, '#ced4da');
    plateGrad.addColorStop(1, '#495057');
    ctx.fillStyle = plateGrad;
    ctx.beginPath();
    ctx.roundRect(-3.5, -42.5, 13, 5.5, 1.5);
    ctx.fill();
    ctx.strokeStyle = '#343a40';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // 4 Corner Metal Rivets
    ctx.fillStyle = '#212529';
    ctx.fillRect(-2.5, -42, 1, 1);
    ctx.fillRect(8.5, -42, 1, 1);
    ctx.fillRect(-2.5, -38.5, 1, 1);
    ctx.fillRect(8.5, -38.5, 1, 1);

    // Center Ninja Emblem (Spiral Crest)
    ctx.fillStyle = '#1c202e';
    ctx.beginPath();
    ctx.arc(3, -40, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // --- 10. 3D Spiky Anime Hair (Layered Volumetric Clusters) ---
    // Back Hair Shadow Layer
    ctx.fillStyle = '#0c0d12';
    ctx.beginPath();
    ctx.moveTo(-12, -41);
    ctx.lineTo(-16, -48);
    ctx.lineTo(-12, -47);
    ctx.lineTo(-13, -56);
    ctx.lineTo(-6, -49);
    ctx.lineTo(-3, -59);
    ctx.lineTo(3, -49);
    ctx.lineTo(8, -58);
    ctx.lineTo(9, -47);
    ctx.lineTo(14, -51);
    ctx.lineTo(10, -42);
    ctx.fill();

    // Front Hair Volumetric Layer with 3D Light Highlights
    const hairGrad = ctx.createLinearGradient(0, -60, 0, -35);
    hairGrad.addColorStop(0, '#32364a'); // Sun rim highlight on tips
    hairGrad.addColorStop(0.4, '#1b1d28');
    hairGrad.addColorStop(1, '#0e0f14');
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.moveTo(-11, -41);
    ctx.lineTo(-14, -46);
    ctx.lineTo(-10, -45);
    ctx.lineTo(-11, -54);
    ctx.lineTo(-5, -48);
    ctx.lineTo(-2, -56);
    ctx.lineTo(3, -48);
    ctx.lineTo(7, -55);
    ctx.lineTo(7, -46);
    ctx.lineTo(12, -49);
    ctx.lineTo(9, -41);
    ctx.lineTo(8, -37);
    ctx.lineTo(-10, -37);
    ctx.closePath();
    ctx.fill();

    // Hair Spiky Strands & Golden Sun Rim Edge
    ctx.fillStyle = 'rgba(255, 210, 122, 0.45)'; // Sunset rim light
    ctx.beginPath();
    ctx.moveTo(-3, -56); ctx.lineTo(-1, -57); ctx.lineTo(1, -53);
    ctx.moveTo(6, -55); ctx.lineTo(8, -56); ctx.lineTo(6, -50);
    ctx.fill();

    // --- 11. 3D Arms & Chopping Action ---
    if (isAttacking) {
      // Dynamic Forward Strike with 3D Foreshortening
      // 3D Muscular Bicep
      const armGrad = ctx.createLinearGradient(8, -26, 17, -20);
      armGrad.addColorStop(0, '#f2c08f');
      armGrad.addColorStop(0.6, '#ffd8b5');
      armGrad.addColorStop(1, '#d48b55');
      ctx.fillStyle = armGrad;
      ctx.beginPath();
      ctx.ellipse(13, -24, 7, 4.5, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // 3D Bandaged Forearm (Gray Wraps with Ring Ridges)
      const wrapGrad = ctx.createLinearGradient(17, -28, 26, -23);
      wrapGrad.addColorStop(0, '#8d99ae');
      wrapGrad.addColorStop(0.5, '#edf2f4');
      wrapGrad.addColorStop(1, '#6c757d');
      ctx.fillStyle = wrapGrad;
      ctx.fillRect(17, -27, 10, 8.5);
      // Wrap ridges
      ctx.strokeStyle = '#4a5568';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(20, -27); ctx.lineTo(20, -18.5);
      ctx.moveTo(23, -27); ctx.lineTo(23, -18.5);
      ctx.stroke();

      // Fingerless Ninja Glove
      ctx.fillStyle = '#1a1d29';
      ctx.fillRect(26, -27, 7, 7.5);
      // Metal hand plate
      ctx.fillStyle = '#adb5bd';
      ctx.fillRect(27, -26, 4, 3);

      // --- 3D Gleaming Blade Slash with Speed Trails & Fire Glow ---
      ctx.save();
      // Outer Crimson Glow Bloom
      ctx.shadowColor = '#ff3366';
      ctx.shadowBlur = 18;

      // 3D Katana Blade (Polished Steel)
      const bladeGrad = ctx.createLinearGradient(30, -32, 30, -25);
      bladeGrad.addColorStop(0, '#f8f9fa');
      bladeGrad.addColorStop(0.4, '#ffffff'); // Gleaming chrome
      bladeGrad.addColorStop(1, '#ced4da');
      ctx.fillStyle = bladeGrad;
      ctx.fillRect(30, -31, 32, 4.5);

      // 3D Blade Curved Tip
      ctx.beginPath();
      ctx.moveTo(62, -31);
      ctx.lineTo(70, -28.5);
      ctx.lineTo(62, -26.5);
      ctx.closePath();
      ctx.fill();

      // Blade Spine Blood Groove (Bo-hi)
      ctx.fillStyle = '#6c757d';
      ctx.fillRect(30, -29, 28, 1);
      ctx.restore();

      // Dynamic 3D Fiery Crimson Slash Trail Arc
      ctx.save();
      const slashArc = ctx.createLinearGradient(10, -50, 70, 0);
      slashArc.addColorStop(0, 'rgba(255, 77, 109, 0)');
      slashArc.addColorStop(0.5, 'rgba(255, 77, 109, 0.9)');
      slashArc.addColorStop(1, 'rgba(255, 210, 63, 1)'); // Gold spark tip
      ctx.strokeStyle = slashArc;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(36, -28, 34, -0.7, 0.7);
      ctx.stroke();

      // Inner White Speed Arc
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(36, -28, 34, -0.4, 0.4);
      ctx.stroke();
      ctx.restore();

    } else {
      // Ready Martial Stance (Poised Combat Pose)
      // 3D Deltoid & Bicep
      const readyArm = ctx.createLinearGradient(6, -25, 12, -19);
      readyArm.addColorStop(0, '#f2c08f');
      readyArm.addColorStop(0.5, '#ffd8b5');
      readyArm.addColorStop(1, '#c97a47');
      ctx.fillStyle = readyArm;
      ctx.beginPath();
      ctx.ellipse(9, -23, 4.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bandaged Forearm
      const wrapGrad = ctx.createLinearGradient(7, -19, 13, -13);
      wrapGrad.addColorStop(0, '#adb5bd');
      wrapGrad.addColorStop(0.5, '#f8f9fa');
      wrapGrad.addColorStop(1, '#6c757d');
      ctx.fillStyle = wrapGrad;
      ctx.fillRect(7, -19, 6.5, 6);

      // Dark Glove Hand
      ctx.fillStyle = '#161924';
      ctx.fillRect(7.5, -13, 6, 4.5);
      // Knuckle highlight
      ctx.fillStyle = '#ced4da';
      ctx.fillRect(8.5, -12, 3, 1.5);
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
