// dialogue.js — the keeper's lines and the dialogue panel that shows them.
// One job: words. No state lives here; main.js holds the current line.

export const KEEPER_NAME = 'ELIAS, THE KEEPER';

// Every line the keeper can say, keyed by what caused it.
export const LINES = {
  intro: 'One more night, then the new keeper comes. The fog will be here by midnight — the lamp must burn.',
  telescope: 'The sea is calm tonight... but the fog will come by midnight. I must light the lamp.',
  telescopeAgain: 'The horizon is empty. No ships yet — the lamp will call them home.',
  key: 'The old key. Rusted, but it still turns. The lamp room is mine to open.',
  keyAgain: 'The key is warm from my pocket. It has opened that door for forty years.',
  lampLocked: 'The lamp room is locked. I need the key first.',
  lampLit: 'There — the beam is lit. The ships will find the shore tonight. My last night ends in light.',
  lampAgain: 'The beam sweeps the sea, steady as a heartbeat. They will see it for twenty miles.',
};

export const DIALOGUE_PANEL = { x: 40, y: 508, w: 1200, h: 92 };

/** Draw the dialogue panel with a speaker name and a line of text. */
export function drawDialogue(ctx, line, time) {
  const p = DIALOGUE_PANEL;
  ctx.save();
  ctx.fillStyle = 'rgba(12, 24, 28, 0.88)';
  roundRect(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#e8a94e';
  ctx.lineWidth = 2;
  roundRect(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.stroke();
  // Small amber caret that bobs above the panel, pointing at the keeper.
  const bob = Math.sin(time * 3) * 2;
  ctx.fillStyle = '#e8a94e';
  ctx.beginPath();
  ctx.moveTo(p.x + 28, p.y + 2);
  ctx.lineTo(p.x + 40, p.y - 10 - bob);
  ctx.lineTo(p.x + 52, p.y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8a94e';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(KEEPER_NAME, p.x + 24, p.y + 30);
  ctx.fillStyle = '#f6e8c8';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText(line, p.x + 24, p.y + 62);
  ctx.restore();
}

/** Rounded rectangle path helper (no Path2D, so it also runs on a stub context). */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
