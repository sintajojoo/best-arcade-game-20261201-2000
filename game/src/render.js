// Everything the player sees, drawn on one canvas: the warung kitchen, the wok,
// the falling ingredients, the HUD (score on top, lives in a corner, wave and
// combo), particles, banners and the four screens. No images, no fonts from the
// network — every sprite is canvas shapes.
import { BEST_KEY, FIELD, FONT, LIVES, PALETTE, WAJAN } from './config.js';
import { KIND_AYAM, KIND_BAWANG, KIND_CABAI, KIND_GOSONG, KIND_KECAP, KIND_TELUR, KIND_UDANG } from './world.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fitCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const offsetX = (canvas.width - FIELD.width * scale) / 2;
    const offsetY = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    return scale;
  }

  // ---- the warung kitchen behind the game ---------------------------------
  // `showSign` is false on the title and game-over screens, whose big centre
  // text would collide with the hanging sign.
  function drawKitchen(showSign) {
    const wall = ctx.createLinearGradient(0, 0, 0, FIELD.counterY);
    wall.addColorStop(0, PALETTE.wallTop);
    wall.addColorStop(1, PALETTE.wallBottom);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.counterY);
    // Brick courses.
    ctx.fillStyle = PALETTE.brick;
    for (let row = 0; row < 9; row += 1) {
      const y = 96 + row * 58;
      const offset = row % 2 === 0 ? 0 : 62;
      for (let x = -124 + offset; x < FIELD.width; x += 124) {
        ctx.globalAlpha = 0.16;
        ctx.fillRect(x + 4, y, 116, 50);
      }
    }
    ctx.globalAlpha = 1;
    // Shelf with jars and a hanging sign.
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(88, 150, 300, 14);
    ctx.fillRect(892, 150, 300, 14);
    drawJar(120, 96, '#c94f4f');
    drawJar(180, 96, '#e8a33d');
    drawJar(240, 96, '#7ba05b');
    drawJar(300, 96, '#b388d9');
    drawJar(924, 96, '#e8a33d');
    drawJar(984, 96, '#c94f4f');
    drawJar(1044, 96, '#7ba05b');
    drawJar(1104, 96, '#b388d9');
    // Hanging lamps with a warm glow.
    drawLamp(470, 0);
    drawLamp(810, 0);
    // Chalkboard menu, left — fills the middle of the wall, clear of the title text.
    ctx.fillStyle = '#2e2a26';
    roundRect(ctx, 56, 268, 252, 160, 10);
    ctx.fill();
    ctx.strokeStyle = '#8a6d4b';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#f2e3c6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillText('MENU', 182, 296);
    ctx.font = `20px ${FONT}`;
    ctx.fillText('NASI GORENG  15K', 182, 330);
    ctx.fillText('MIE GORENG  13K', 182, 358);
    ctx.fillText('ES TEH MANIS  5K', 182, 386);
    ctx.fillText('KERUPUK  2K', 182, 414);
    // A string of chillies and garlic, right — the warung's decoration.
    drawGarland(1010, 310);
    if (showSign) {
      // The warung's sign.
      ctx.fillStyle = '#5a2d12';
      roundRect(ctx, 470, 176, 340, 64, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `bold 30px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('WARUNG SINTA', 640, 200);
      ctx.fillStyle = '#f2e3c6';
      ctx.font = `16px ${FONT}`;
      ctx.fillText('NASI GORENG • SEJAK 1987', 640, 226);
    }
    // Wooden counter along the bottom.
    ctx.fillStyle = PALETTE.counterTop;
    ctx.fillRect(0, FIELD.counterY, FIELD.width, 16);
    ctx.fillStyle = PALETTE.counter;
    ctx.fillRect(0, FIELD.counterY + 16, FIELD.width, FIELD.height - FIELD.counterY - 16);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, FIELD.counterY + 16, 3, FIELD.height - FIELD.counterY - 16);
  }

  function drawJar(x, y, color) {
    ctx.fillStyle = color;
    roundRect(ctx, x, y, 44, 54, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 8, y + 8, 8, 34);
    ctx.fillStyle = '#3a2415';
    ctx.fillRect(x + 6, y - 6, 32, 10);
  }

  function drawGarland(x, y) {
    ctx.strokeStyle = '#3a2415';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 105, y + 26, x + 210, y);
    ctx.stroke();
    for (let index = 0; index < 5; index += 1) {
      const gx = x + 12 + index * 46;
      const gy = y + 8 + (index % 2 === 0 ? 14 : 22);
      if (index % 2 === 0) {
        // Dried chilli.
        ctx.fillStyle = PALETTE.cabai;
        ctx.beginPath();
        ctx.ellipse(gx, gy, 7, 16, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.cabaiStem;
        ctx.fillRect(gx - 3, gy - 20, 6, 7);
      } else {
        // Garlic bulb.
        ctx.fillStyle = '#f5efe0';
        ctx.beginPath();
        ctx.arc(gx, gy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#cbb98f';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(gx, gy - 10);
        ctx.lineTo(gx, gy + 10);
        ctx.stroke();
      }
    }
  }

  function drawLamp(x, topY) {
    ctx.strokeStyle = '#3a2415';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x, 64);
    ctx.stroke();
    const glow = ctx.createRadialGradient(x, 84, 6, x, 84, 90);
    glow.addColorStop(0, 'rgba(255,217,138,0.55)');
    glow.addColorStop(1, 'rgba(255,217,138,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 90, 0, 180, 180);
    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath();
    ctx.moveTo(x - 34, 64);
    ctx.lineTo(x + 34, 64);
    ctx.lineTo(x + 18, 92);
    ctx.lineTo(x - 18, 92);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.beginPath();
    ctx.arc(x, 92, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- the wok -------------------------------------------------------------
  function drawWajan(state, time) {
    const wajan = state.wajan;
    const blink = wajan.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.35;
    ctx.translate(wajan.x + wajan.width / 2, wajan.y + wajan.height / 2);
    ctx.rotate(wajan.tilt);
    // A small blue-orange flame licks the pan from the stove below.
    ctx.fillStyle = '#ff7b24';
    ctx.beginPath();
    ctx.moveTo(-34, wajan.height / 2 + 2);
    ctx.quadraticCurveTo(-26, wajan.height / 2 + 22, -18, wajan.height / 2 + 4);
    ctx.quadraticCurveTo(-26, wajan.height / 2 + 10, -34, wajan.height / 2 + 2);
    ctx.fill();
    ctx.fillStyle = '#3a86ff';
    ctx.beginPath();
    ctx.moveTo(18, wajan.height / 2 + 2);
    ctx.quadraticCurveTo(26, wajan.height / 2 + 20, 34, wajan.height / 2 + 4);
    ctx.quadraticCurveTo(26, wajan.height / 2 + 10, 18, wajan.height / 2 + 2);
    ctx.fill();
    // Handle to the left.
    ctx.fillStyle = PALETTE.panHandle;
    roundRect(ctx, -wajan.width / 2 - 44, -5, 48, 10, 5);
    ctx.fill();
    // The pan: a wide dark bowl with a steel rim.
    ctx.fillStyle = PALETTE.pan;
    ctx.beginPath();
    ctx.ellipse(0, 0, wajan.width / 2, wajan.height / 2 + 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3f47';
    ctx.beginPath();
    ctx.ellipse(0, -3, wajan.width / 2 - 8, wajan.height / 2 - 2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Fried rice heaped in the pan.
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.ellipse(-12, -6, 34, 9, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#d18a2e';
    ctx.beginPath();
    ctx.ellipse(22, -7, 24, 7, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#7ba05b';
    ctx.fillRect(-26, -12, 6, 4);
    ctx.fillRect(8, -14, 6, 4);
    ctx.fillRect(30, -11, 6, 4);
    // Steel rim highlight.
    ctx.strokeStyle = PALETTE.panRim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -3, wajan.width / 2 - 8, wajan.height / 2 - 2, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.restore();
  }

  function drawMiniWajan(x, y, alive) {
    ctx.save();
    ctx.translate(x, y);
    if (!alive) ctx.globalAlpha = 0.22;
    ctx.fillStyle = PALETTE.panHandle;
    ctx.fillRect(-26, -3, 11, 5);
    ctx.fillStyle = '#3a3f47';
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.ellipse(0, -2, 11, 5, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -1, 17, 9, 0, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.restore();
  }

  // ---- falling ingredients ---------------------------------------------------
  function drawIngredient(item) {
    const x = item.x + item.width / 2;
    const y = item.y + item.height / 2;
    const radius = item.width / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(item.wobble) * 0.18 + item.spin * 0.12);
    if (item.kind === KIND_TELUR) {
      ctx.fillStyle = PALETTE.eggWhite;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.yolk;
      ctx.beginPath();
      ctx.arc(2, 1, radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.arc(-1, -2, radius * 0.14, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === KIND_BAWANG) {
      ctx.fillStyle = PALETTE.onion;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.onionSkin;
      ctx.lineWidth = 2.5;
      for (let ring = 1; ring <= 3; ring += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, (radius * ring) / 3.4, 0.3, Math.PI - 0.3);
        ctx.stroke();
      }
      ctx.fillStyle = '#5e8c3a';
      ctx.beginPath();
      ctx.moveTo(-4, -radius + 2);
      ctx.lineTo(0, -radius - 8);
      ctx.lineTo(5, -radius + 2);
      ctx.closePath();
      ctx.fill();
    } else if (item.kind === KIND_KECAP) {
      ctx.fillStyle = PALETTE.kecap;
      roundRect(ctx, -radius * 0.55, -radius * 0.7, radius * 1.1, radius * 1.5, 6);
      ctx.fill();
      ctx.fillRect(-radius * 0.28, -radius - 6, radius * 0.56, 10);
      ctx.fillStyle = PALETTE.kecapLabel;
      ctx.fillRect(-radius * 0.55, -radius * 0.1, radius * 1.1, radius * 0.55);
      ctx.fillStyle = '#7a1f1f';
      ctx.font = `bold ${Math.round(radius * 0.5)}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('KECAP', 0, radius * 0.18);
    } else if (item.kind === KIND_CABAI) {
      ctx.fillStyle = PALETTE.cabai;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.9, -radius * 0.4);
      ctx.quadraticCurveTo(0, -radius * 1.1, radius * 0.9, -radius * 0.5);
      ctx.quadraticCurveTo(radius * 0.7, radius * 0.7, 0, radius * 0.85);
      ctx.quadraticCurveTo(-radius * 0.7, radius * 0.6, -radius * 0.9, -radius * 0.4);
      ctx.fill();
      ctx.fillStyle = PALETTE.cabaiStem;
      ctx.fillRect(-4, -radius - 6, 8, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(-radius * 0.3, -radius * 0.3, radius * 0.3, radius * 0.14, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === KIND_AYAM) {
      ctx.fillStyle = PALETTE.ayam;
      ctx.beginPath();
      ctx.arc(-radius * 0.15, -radius * 0.1, radius * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.ayamBone;
      ctx.fillRect(radius * 0.3, -2, radius * 0.7, 5);
      ctx.beginPath();
      ctx.arc(radius * 0.95, -4, 5, 0, Math.PI * 2);
      ctx.arc(radius * 0.95, 5, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(180,90,20,0.6)';
      ctx.beginPath();
      ctx.arc(-radius * 0.3, -radius * 0.3, radius * 0.16, 0, Math.PI * 2);
      ctx.arc(radius * 0.1, radius * 0.2, radius * 0.13, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === KIND_UDANG) {
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, radius * 1.7);
      glow.addColorStop(0, 'rgba(255,210,63,0.55)');
      glow.addColorStop(1, 'rgba(255,210,63,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(-radius * 1.7, -radius * 1.7, radius * 3.4, radius * 3.4);
      ctx.strokeStyle = PALETTE.udang;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.62, 0.4, Math.PI * 1.7);
      ctx.stroke();
      ctx.strokeStyle = '#e09c00';
      ctx.lineWidth = 2;
      for (let seg = 0; seg < 3; seg += 1) {
        const angle = 0.7 + seg * 0.55;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * radius * 0.42, Math.sin(angle) * radius * 0.42);
        ctx.lineTo(Math.cos(angle) * radius * 0.82, Math.sin(angle) * radius * 0.82);
        ctx.stroke();
      }
    } else if (item.kind === KIND_GOSONG) {
      ctx.fillStyle = PALETTE.burnt;
      ctx.beginPath();
      ctx.moveTo(-radius, 2);
      ctx.lineTo(-radius * 0.6, -radius * 0.7);
      ctx.lineTo(-radius * 0.1, -radius * 0.4);
      ctx.lineTo(radius * 0.3, -radius * 0.85);
      ctx.lineTo(radius * 0.7, -radius * 0.3);
      ctx.lineTo(radius, radius * 0.3);
      ctx.lineTo(radius * 0.5, radius * 0.8);
      ctx.lineTo(0, radius * 0.6);
      ctx.lineTo(-radius * 0.5, radius * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3d3d46';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.4, -radius * 0.2);
      ctx.lineTo(0, radius * 0.1);
      ctx.lineTo(radius * 0.4, -radius * 0.3);
      ctx.stroke();
      ctx.fillStyle = '#ff5252';
      ctx.beginPath();
      ctx.arc(-radius * 0.3, -radius * 0.1, 2.5, 0, Math.PI * 2);
      ctx.arc(radius * 0.3, -radius * 0.1, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- particles, floating scores -------------------------------------------
  function drawParticles(state) {
    for (const particle of state.particles) {
      if (!particle.active) continue;
      const fade = Math.max(0, particle.life / particle.maxLife);
      if (particle.kind === 0) {
        ctx.globalAlpha = fade;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * fade + 1, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalAlpha = fade * 0.5;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * (1.6 - fade * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawFloaters(state) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const floater of state.floaters) {
      if (!floater.active) continue;
      const fade = Math.max(0, floater.life / floater.maxLife);
      ctx.globalAlpha = fade;
      ctx.font = `bold 26px ${FONT}`;
      ctx.fillStyle = '#fff7e8';
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = 4;
      ctx.strokeText(floater.text, floater.x, floater.y);
      ctx.fillText(floater.text, floater.x, floater.y);
    }
    ctx.globalAlpha = 1;
  }

  // ---- HUD: score on top, lives in a corner, wave, combo ----------------------
  function drawHud(state, best, muted) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, FIELD.width, 84);
    // Lives, top-left: mini woks.
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('NYAWA', 24, 28);
    for (let index = 0; index < LIVES; index += 1) {
      drawMiniWajan(58 + index * 56, 58, index < state.lives);
    }
    // Score, top-centre: the label sits above the number, never behind it.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillText('SKOR', FIELD.width / 2, 16);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 40px ${FONT}`;
    ctx.fillText(String(state.score).padStart(6, '0'), FIELD.width / 2, 50);
    // Combo badge under the score, only while a multiplier is live.
    if (state.multiplier > 1) {
      const label = `COMBO x${state.multiplier}  •  ${state.combo} BERUNTUN`;
      ctx.font = `bold 19px ${FONT}`;
      const width = ctx.measureText(label).width + 28;
      ctx.fillStyle = '#8a5a00';
      roundRect(ctx, FIELD.width / 2 - width / 2, 58, width, 28, 14);
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(label, FIELD.width / 2, 78);
    }
    // Wave + order progress, top-right.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 30px ${FONT}`;
    ctx.fillText(`WAVE ${state.wave}`, FIELD.width - 24, 40);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 15px ${FONT}`;
    ctx.fillText(`PESANAN ${Math.min(state.caughtThisWave, state.quota)}/${state.quota}`, FIELD.width - 24, 64);
    const barWidth = 150;
    const barX = FIELD.width - 24 - barWidth;
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(barX, 72, barWidth, 7);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(barX, 72, barWidth * Math.min(1, state.caughtThisWave / state.quota), 7);
    // Mute state, bottom-right of the counter.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${FONT}`;
    ctx.fillText(muted ? 'SUARA: MATI  (M)' : 'SUARA: NYALA  (M)', FIELD.width - 16, FIELD.height - 12);
    if (best > 0 && state.score < best) {
      ctx.textAlign = 'left';
      ctx.fillText(`TERBAIK: ${best}`, 16, FIELD.height - 12);
    }
  }

  function drawBanner(state) {
    if (state.phase !== 'between') return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(24,16,8,0.55)';
    ctx.fillRect(0, 240, FIELD.width, 130);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 52px ${FONT}`;
    ctx.fillText('PESANAN SELESAI!', FIELD.width / 2, 282);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillText(`Wave ${state.wave + 1} datang — pelanggan makin lapar…`, FIELD.width / 2, 330);
    ctx.restore();
  }

  function dimOverlay(alpha) {
    ctx.fillStyle = `rgba(20,12,6,${alpha})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawTitle(state, best) {
    dimOverlay(0.55);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 84px ${FONT}`;
    ctx.fillText('NASI GORENG', FIELD.width / 2, 218);
    ctx.fillText('PANIK!', FIELD.width / 2, 306);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 30px ${FONT}`;
    ctx.fillText('Tangkap bahan, hindari yang gosong!', FIELD.width / 2, 388);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `22px ${FONT}`;
    ctx.fillText('← → / A D atau seret mouse — tangkap telur, bawang, kecap, cabai, ayam', FIELD.width / 2, 440);
    ctx.fillText('Udang emas = 50 poin • Combo beruntun menaikkan pengali sampai x5', FIELD.width / 2, 472);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillText('TEKAN SPASI / KLIK UNTUK MULAI', FIELD.width / 2, 540);
    if (best > 0) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `bold 22px ${FONT}`;
      ctx.fillText(`SKOR TERBAIK: ${best}`, FIELD.width / 2, 586);
    }
  }

  function drawPaused() {
    dimOverlay(0.6);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 64px ${FONT}`;
    ctx.fillText('JEDA', FIELD.width / 2, 320);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `24px ${FONT}`;
    ctx.fillText('Tekan P untuk lanjut masak', FIELD.width / 2, 380);
  }

  function drawOver(state, best) {
    dimOverlay(0.72);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `bold 76px ${FONT}`;
    ctx.fillText('GAME OVER', FIELD.width / 2, 210);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText('SKOR AKHIR', FIELD.width / 2, 300);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 96px ${FONT}`;
    ctx.fillText(String(state.score), FIELD.width / 2, 386);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 26px ${FONT}`;
    const bestLine = state.score >= best && state.score > 0 ? `REKOR BARU! TERBAIK: ${best}` : `TERBAIK: ${best}   •   WAVE ${state.wave}`;
    ctx.fillText(bestLine, FIELD.width / 2, 470);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillText('TEKAN R / KLIK UNTUK MAIN LAGI', FIELD.width / 2, 540);
  }

  function draw(state, screen, best, muted, time) {
    const scale = fitCanvas();
    const showSign = screen !== SCREEN_TITLE && screen !== SCREEN_OVER;
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawKitchen(showSign);
    if (screen === SCREEN_TITLE) {
      for (const item of state.items) if (item.active) drawIngredient(item);
      drawParticles(state);
      drawWajan(state, time);
      drawTitle(state, best);
      return scale;
    }
    for (const item of state.items) if (item.active) drawIngredient(item);
    drawParticles(state);
    drawWajan(state, time);
    drawFloaters(state);
    drawHud(state, best, muted);
    drawBanner(state);
    if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
    return scale;
  }

  return { draw };
}
