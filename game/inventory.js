// inventory.js — the keeper's pockets and the strip at the bottom of the screen.
// One job: hold the two objects and draw the strip. State lives in main.js.

export const INVENTORY_STRIP = { x: 0, y: 608, w: 1280, h: 112 };
export const SLOT_SIZE = 76;
export const SLOT_GAP = 16;
export const SLOT_ORIGIN = { x: 560, y: 626 };

// The two objects the keeper can carry, in the order they are found.
export const ITEMS = {
  telescope: { id: 'telescope', name: 'Brass Telescope', blurb: 'Polished brass. It still finds ships.' },
  key: { id: 'key', name: 'Rusted Key', blurb: 'Opens the lamp room.' },
};

/** True when the inventory already holds the item. */
export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** Add an item once; returns true when it was newly added. */
export function addItem(state, id) {
  if (hasItem(state, id)) return false;
  state.inventory.push(id);
  return true;
}

/** Draw the inventory strip: title, two slots, and the items inside them. */
export function drawInventory(ctx, state, time) {
  const s = INVENTORY_STRIP;
  ctx.save();
  ctx.fillStyle = '#12242a';
  ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.fillStyle = '#0a181c';
  ctx.fillRect(s.x, s.y, s.w, 3);
  ctx.fillStyle = '#e8a94e';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('I N V E N T O R Y', 40, s.y + 34);
  ctx.fillStyle = '#9db8b0';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Click what glows. Tab moves, Enter uses.', 40, s.y + 58);
  ctx.fillStyle = '#7d94a0';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('The Lighthouse Keeper\u2019s Last Night', 1240, s.y + 34);
  ctx.fillText(state.lampLit ? 'The lamp burns.' : 'The lamp is dark.', 1240, s.y + 58);

  // Two slots: a dashed outline while empty, the object once found.
  const ids = ['telescope', 'key'];
  for (let i = 0; i < ids.length; i++) {
    const x = SLOT_ORIGIN.x + i * (SLOT_SIZE + SLOT_GAP);
    const y = SLOT_ORIGIN.y;
    ctx.strokeStyle = '#4a6a72';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.strokeRect(x, y, SLOT_SIZE, SLOT_SIZE);
    ctx.setLineDash([]);
    const id = ids[i];
    if (hasItem(state, id)) {
      ctx.fillStyle = '#1d3a42';
      ctx.fillRect(x + 3, y + 3, SLOT_SIZE - 6, SLOT_SIZE - 6);
      drawItemIcon(ctx, id, x + SLOT_SIZE / 2, y + SLOT_SIZE / 2 - 6, time);
      ctx.fillStyle = '#f6e8c8';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, x + SLOT_SIZE / 2, y + SLOT_SIZE - 8);
    }
  }
  ctx.restore();
}

/** The small icon for one carried object, drawn in the slot. */
export function drawItemIcon(ctx, id, cx, cy, time) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#e8c98a';
  ctx.fillStyle = '#e8c98a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  if (id === 'telescope') {
    // Brass tube, slightly tilted, on a tiny tripod.
    ctx.rotate(-0.5);
    ctx.fillRect(-22, -7, 40, 14);
    ctx.fillStyle = '#8a6a2f';
    ctx.fillRect(18, -9, 8, 18);
    ctx.beginPath();
    ctx.moveTo(-14, 8);
    ctx.lineTo(-20, 20);
    ctx.moveTo(0, 8);
    ctx.lineTo(0, 20);
    ctx.moveTo(14, 8);
    ctx.lineTo(20, 20);
    ctx.stroke();
  } else if (id === 'key') {
    // Old key: ring, shaft, two teeth.
    ctx.beginPath();
    ctx.arc(-12, -8, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.lineTo(20, 16);
    ctx.moveTo(12, 8);
    ctx.lineTo(18, 16);
    ctx.moveTo(16, 4);
    ctx.lineTo(22, 12);
    ctx.stroke();
  }
  ctx.restore();
}
