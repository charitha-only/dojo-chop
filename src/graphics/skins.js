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

    const skinId = storage.profile.equippedSkin || 'ronin';
    const skinDef = CONFIG.SKINS.find(s => s.id === skinId) || CONFIG.SKINS[0];
    const { colors } = skinDef;

    const isDead = state === 'over';
    const flash = isDead && Math.floor(overT * 14) % 2 === 0;

    // Idle breathing slight translation
    const idleY = state === 'play' ? Math.sin(clock * 6) * 1.5 : 0;
    ctx.translate(0, idleY);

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
      // Ninja Cowl
      ctx.fillStyle = '#1c1b24';
      ctx.fillRect(-10, -44, 20, 18);
      // Eye slit
      ctx.fillStyle = '#f2c08f';
      ctx.fillRect(-7, -38, 14, 6);
      ctx.fillStyle = '#9b5de5';
      ctx.fillRect(2, -37, 3, 3);
    } else if (skinDef.id === 'cyber_blade') {
      // Cyber Helmet
      ctx.fillStyle = '#161226';
      ctx.fillRect(-10, -44, 20, 18);
      // Glowing Visor
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(-9, -38, 18, 6);
      ctx.shadowColor = '#00f5d4';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, -37, 7, 4);
      ctx.shadowBlur = 0;
    } else {
      // Skin tone face
      ctx.fillStyle = '#f2c08f';
      ctx.fillRect(-10, -44, 20, 18);

      // Hair
      ctx.fillStyle = skinDef.id === 'sakura_monk' ? '#ffccd5' : '#16121c';
      ctx.fillRect(-11, -48, 22, 8);
      ctx.fillRect(-11, -44, 5, 10);
      // Eye
      ctx.fillStyle = '#111';
      ctx.fillRect(4, -38, 3, 3);

      // Headband / Crest
      ctx.fillStyle = colors.accent;
      ctx.fillRect(-11, -45, 22, 3);
      if (skinDef.id === 'golden_shogun') {
        // Kabuto golden crest horns
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.moveTo(-6, -48);
        ctx.lineTo(-2, -56);
        ctx.lineTo(2, -48);
        ctx.fill();
      }
    }

    // Arm & Weapon Chop Animation
    if (punch > 0) {
      // Extended slash pose
      ctx.fillStyle = colors.robe;
      ctx.fillRect(8, -24, 12, 7);
      ctx.fillStyle = '#f2c08f';
      ctx.fillRect(20, -24, 8, 7);

      // Blade / Katana Slash
      ctx.save();
      ctx.shadowColor = colors.glow;
      ctx.shadowBlur = 10;
      ctx.fillStyle = colors.blade;
      ctx.fillRect(24, -28, 24, 4);
      // Blade tip
      ctx.beginPath();
      ctx.moveTo(48, -28);
      ctx.lineTo(54, -26);
      ctx.lineTo(48, -24);
      ctx.fill();
      ctx.restore();

      // Slash arc aura
      ctx.strokeStyle = colors.glow;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(28, -26, 26, -0.6, 0.6);
      ctx.stroke();
    } else {
      // Idle / ready stance
      ctx.fillStyle = colors.robe;
      ctx.fillRect(6, -24, 6, 6);
      ctx.fillStyle = '#f2c08f';
      ctx.fillRect(6, -18, 6, 6);

      // Sheathed Katana hilt
      ctx.fillStyle = colors.accent;
      ctx.fillRect(-14, -18, 6, 4);
      ctx.fillStyle = colors.blade;
      ctx.fillRect(-18, -17, 4, 2);
    }

    ctx.restore();
  }
}

export const skinRenderer = new SkinRenderer();
