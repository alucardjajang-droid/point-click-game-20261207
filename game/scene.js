// scene.js — paints the coastal dusk scene on the canvas.
// One job: draw everything the eye sees (sky, sea, cliffs, lighthouse, keeper,
// hotspots, beam, title). Game state comes in; nothing is mutated here.

import { HOTSPOTS, focusedHotspot } from './hotspots.js';

export const VIEW = { w: 1280, h: 720 };
export const HORIZON_Y = 430;

const CREAM = '#f6e8c8';
const AMBER = '#e8a94e';
const AMBER_BRIGHT = '#f6b73c';

/** Draw the whole frame: scene, markers, title, and the lit-lamp ending. */
export function drawScene(ctx, state, time, hoverId) {
  drawSky(ctx, state, time);
  drawSea(ctx, state, time);
  drawCliffs(ctx);
  drawLighthouse(ctx, state, time);
  drawTelescope(ctx, time);
  drawKeeper(ctx, time);
  if (state.lampLit) drawBeam(ctx, time);
  drawHotspotMarkers(ctx, state, time, hoverId);
  drawTitle(ctx, state);
}

/** Dusk sky: cream to peach to rose, a low sun, stars once the lamp burns. */
function drawSky(ctx, state, time) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  g.addColorStop(0, '#f7e9c9');
  g.addColorStop(0.55, '#f0b57e');
  g.addColorStop(1, '#d98a63');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, HORIZON_Y);
  // Low sun, half-sunk toward the horizon.
  const sunX = 300;
  const sunY = 392;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(249, 217, 118, 0.9)');
  glow.addColorStop(1, 'rgba(249, 217, 118, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 130, sunY - 130, 260, 260);
  ctx.fillStyle = '#f9d976';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
  ctx.fill();
  // A few drifting clouds.
  ctx.fillStyle = 'rgba(246, 232, 200, 0.55)';
  cloud(ctx, 620, 90, 1);
  cloud(ctx, 900, 150, 0.7);
  cloud(ctx, 180, 180, 0.8);
  // Night deepens once the lamp is lit: stars come out.
  if (state.lampLit) {
    ctx.fillStyle = 'rgba(255, 246, 220, 0.9)';
    const stars = [[120, 60], [240, 110], [480, 50], [700, 130], [1080, 70], [1180, 140], [60, 220], [560, 180]];
    for (const [x, y] of stars) {
      const tw = 0.5 + 0.5 * Math.sin(time * 2 + x);
      ctx.globalAlpha = 0.35 + 0.55 * tw;
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 70 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 45 * s, y + 6 * s, 50 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 50 * s, y + 7 * s, 45 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Deep teal sea with pale wave streaks and, once lit, the answering ship. */
function drawSea(ctx, state, time) {
  const g = ctx.createLinearGradient(0, HORIZON_Y, 0, 608);
  g.addColorStop(0, '#175a66');
  g.addColorStop(1, '#0c3038');
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON_Y, VIEW.w, 608 - HORIZON_Y);
  // Sun path on the water: a few soft horizontal streaks.
  ctx.strokeStyle = 'rgba(249, 217, 118, 0.4)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const pathY = [446, 472, 500, 532];
  const pathW = [120, 96, 72, 48];
  for (let i = 0; i < pathY.length; i++) {
    const cx = 300;
    ctx.beginPath();
    ctx.moveTo(cx - pathW[i] / 2, pathY[i]);
    ctx.lineTo(cx + pathW[i] / 2, pathY[i]);
    ctx.stroke();
  }
  // Wave streaks drifting slowly.
  ctx.strokeStyle = 'rgba(180, 220, 210, 0.28)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const y = 452 + i * 18;
    const off = Math.sin(time * 0.6 + i * 1.7) * 14;
    const x0 = 60 + ((i * 173) % 900) + off;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x0 + 70 + (i % 3) * 22, y);
    ctx.stroke();
  }
  // The answering ship, only after the lamp is lit.
  if (state.lampLit) {
    ctx.fillStyle = '#0a2026';
    ctx.beginPath();
    ctx.moveTo(180, 424);
    ctx.lineTo(330, 424);
    ctx.lineTo(312, 408);
    ctx.lineTo(198, 408);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(246, 388, 6, 22);
    ctx.fillStyle = AMBER_BRIGHT;
    ctx.beginPath();
    ctx.arc(249, 384, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The rocky headland the lighthouse stands on. */
function drawCliffs(ctx) {
  ctx.fillStyle = '#1d3a42';
  ctx.beginPath();
  ctx.moveTo(600, 608);
  ctx.lineTo(650, 540);
  ctx.lineTo(720, 500);
  ctx.lineTo(820, 470);
  ctx.lineTo(905, 452);
  ctx.lineTo(985, 440);
  ctx.lineTo(1120, 428);
  ctx.lineTo(1280, 408);
  ctx.lineTo(1280, 608);
  ctx.closePath();
  ctx.fill();
  // Warm rim light along the cliff edge.
  ctx.strokeStyle = 'rgba(232, 169, 78, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(650, 540);
  ctx.lineTo(720, 500);
  ctx.lineTo(820, 470);
  ctx.lineTo(905, 452);
  ctx.lineTo(985, 440);
  ctx.lineTo(1120, 428);
  ctx.lineTo(1280, 408);
  ctx.stroke();
  // A few pale gulls.
  ctx.strokeStyle = 'rgba(246, 232, 200, 0.8)';
  ctx.lineWidth = 2;
  for (const [x, y] of [[420, 140], [470, 120], [540, 165]]) {
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.quadraticCurveTo(x, y - 7, x + 9, y);
    ctx.stroke();
  }
}

/** The lighthouse: cream tower, red bands, lamp room, and the key by the door. */
function drawLighthouse(ctx, state, time) {
  // Tower.
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.moveTo(988, 462);
  ctx.lineTo(996, 196);
  ctx.lineTo(1028, 196);
  ctx.lineTo(1036, 462);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = '#a8442e';
  ctx.fillRect(991, 268, 42, 26);
  ctx.fillRect(989, 372, 46, 26);
  // Tower shading on the right edge.
  ctx.fillStyle = 'rgba(120, 70, 40, 0.25)';
  ctx.fillRect(1024, 196, 12, 266);
  // Door at the base, with the key hanging beside it.
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.moveTo(962, 560);
  ctx.lineTo(962, 500);
  ctx.quadraticCurveTo(972, 488, 982, 500);
  ctx.lineTo(982, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.arc(978, 532, 3, 0, Math.PI * 2);
  ctx.fill();
  if (!state.inventory.includes('key')) {
    // The rusted key hangs on a peg on the tower wall, above the door.
    ctx.strokeStyle = '#c98f4e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(948, 444, 7, 0, Math.PI * 2);
    ctx.moveTo(954, 450);
    ctx.lineTo(966, 462);
    ctx.moveTo(960, 456);
    ctx.lineTo(966, 462);
    ctx.stroke();
  }
  // Lamp room: dark frame, amber glass, domed cap.
  ctx.fillStyle = '#1a2a30';
  ctx.fillRect(976, 150, 72, 48);
  const flicker = state.lampLit ? 0.9 : 0.55 + 0.15 * Math.sin(time * 6);
  ctx.fillStyle = state.lampLit ? AMBER_BRIGHT : `rgba(246, 183, 60, ${flicker})`;
  ctx.fillRect(984, 158, 56, 32);
  ctx.fillStyle = '#1a2a30';
  ctx.beginPath();
  ctx.moveTo(972, 150);
  ctx.lineTo(1012, 128);
  ctx.lineTo(1052, 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.arc(1012, 126, 4, 0, Math.PI * 2);
  ctx.fill();
  // Unlit lamp room glows faintly; lit, it blazes.
  const glowR = state.lampLit ? 120 : 46;
  const glowA = state.lampLit ? 0.55 : 0.22 + 0.08 * Math.sin(time * 6);
  const glow = ctx.createRadialGradient(1012, 172, 6, 1012, 172, glowR);
  glow.addColorStop(0, `rgba(246, 183, 60, ${glowA})`);
  glow.addColorStop(1, 'rgba(246, 183, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(1012 - glowR, 172 - glowR, glowR * 2, glowR * 2);
}

/** The brass telescope on its tripod at the cliff edge. */
function drawTelescope(ctx, time) {
  ctx.save();
  ctx.translate(700, 450);
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(-16, 55);
  ctx.moveTo(0, 8);
  ctx.lineTo(0, 55);
  ctx.moveTo(0, 8);
  ctx.lineTo(16, 55);
  ctx.stroke();
  ctx.rotate(-0.45 + Math.sin(time * 0.4) * 0.02);
  ctx.fillStyle = '#c98f4e';
  ctx.fillRect(-34, -10, 62, 20);
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(28, -12, 10, 24);
  ctx.fillStyle = '#f6e8c8';
  ctx.fillRect(-40, -8, 7, 16);
  ctx.restore();
}

/** Elias, the keeper: dark silhouette with an amber rim, lantern in hand. */
function drawKeeper(ctx, time) {
  const x = 880;
  const sway = Math.sin(time * 0.8) * 1.5;
  ctx.save();
  // Feet at y 470 on the cliff path, so the dialogue bar never covers him.
  ctx.translate(x + sway, -130);
  // Coat.
  ctx.fillStyle = '#16262c';
  ctx.beginPath();
  ctx.moveTo(-16, 600);
  ctx.lineTo(-12, 520);
  ctx.quadraticCurveTo(-12, 500, 0, 500);
  ctx.quadraticCurveTo(12, 500, 12, 520);
  ctx.lineTo(16, 600);
  ctx.closePath();
  ctx.fill();
  // Amber rim light on the coat's right edge.
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, 522);
  ctx.lineTo(15, 598);
  ctx.stroke();
  // Head and cap.
  ctx.fillStyle = '#16262c';
  ctx.beginPath();
  ctx.arc(0, 488, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, 476, 26, 6);
  ctx.fillRect(-13, 470, 26, 8);
  // Beard.
  ctx.fillStyle = '#d8c8a8';
  ctx.beginPath();
  ctx.moveTo(-9, 492);
  ctx.quadraticCurveTo(0, 510, 9, 492);
  ctx.quadraticCurveTo(0, 498, -9, 492);
  ctx.fill();
  // Arm holding the lantern out.
  ctx.strokeStyle = '#16262c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, 528);
  ctx.lineTo(28, 548);
  ctx.stroke();
  // Lantern.
  ctx.fillStyle = '#1a2a30';
  ctx.fillRect(24, 548, 16, 22);
  const fl = 0.75 + 0.25 * Math.sin(time * 5);
  ctx.fillStyle = `rgba(246, 183, 60, ${fl})`;
  ctx.fillRect(27, 552, 10, 14);
  const lg = ctx.createRadialGradient(32, 559, 2, 32, 559, 42);
  lg.addColorStop(0, 'rgba(246, 183, 60, 0.5)');
  lg.addColorStop(1, 'rgba(246, 183, 60, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(-10, 517, 84, 84);
  ctx.restore();
}

/** The lit beam sweeping the sea, plus its glow on the water. */
function drawBeam(ctx, time) {
  const lampX = 1012;
  const lampY = 172;
  const sweep = -0.12 + 0.22 * (0.5 + 0.5 * Math.sin(time * 0.35));
  const len = 900;
  const spread = 0.1;
  const x2 = lampX - Math.cos(sweep) * len;
  const y2 = lampY + Math.sin(sweep) * len;
  const g = ctx.createLinearGradient(lampX, lampY, x2, y2);
  g.addColorStop(0, 'rgba(246, 213, 110, 0.55)');
  g.addColorStop(1, 'rgba(246, 213, 110, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(lampX, lampY);
  const px = -Math.sin(sweep);
  const py = Math.cos(sweep);
  ctx.lineTo(x2 + px * len * spread, y2 + py * len * spread);
  ctx.lineTo(x2 - px * len * spread, y2 - py * len * spread);
  ctx.closePath();
  ctx.fill();
}

/** Pulsing amber rings that make the three hotspots look usable. */
function drawHotspotMarkers(ctx, state, time, hoverId) {
  const focused = focusedHotspot(state);
  HOTSPOTS.forEach((h, i) => {
    const isHot = hoverId === h.id || (focused && focused.id === h.id);
    const pulse = 0.5 + 0.5 * Math.sin(time * 2 + i * 2.1);
    const alpha = isHot ? 0.95 : 0.35 + 0.4 * pulse;
    const r = h.r * (isHot ? 1.06 : 0.94 + 0.08 * pulse);
    ctx.save();
    ctx.strokeStyle = `rgba(246, 183, 60, ${alpha})`;
    ctx.lineWidth = isHot ? 4 : 3;
    ctx.beginPath();
    ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(246, 183, 60, ${alpha * 0.9})`;
    ctx.beginPath();
    ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
    ctx.fill();
    if (isHot) {
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      const label = `${h.label} — ${h.hint}`;
      const w = ctx.measureText(label).width + 24;
      const lx = Math.max(12, Math.min(VIEW.w - w - 12, h.x - w / 2));
      const ly = h.y - h.r - 42;
      ctx.fillStyle = 'rgba(12, 24, 28, 0.9)';
      ctx.fillRect(lx, ly, w, 30);
      ctx.strokeStyle = AMBER;
      ctx.lineWidth = 1;
      ctx.strokeRect(lx, ly, w, 30);
      ctx.fillStyle = CREAM;
      ctx.fillText(label, lx + w / 2, ly + 20);
    }
    ctx.restore();
  });
}

/** Title and objective, top left, so the frame reads at a glance. */
function drawTitle(ctx, state) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(20, 20, 20, 0.45)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('THE LIGHTHOUSE KEEPER\u2019S LAST NIGHT', 36, 52);
  ctx.fillStyle = AMBER;
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(state.lampLit ? 'The lamp burns. The ships will find the shore.' : 'Light the lamp before midnight.', 36, 82);
  ctx.restore();
}
