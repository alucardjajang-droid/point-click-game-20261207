// main.js — entry point: wires the canvas, mouse and keyboard to the game.
// One job: own the state, run the frame loop, and translate input into actions.

import { drawScene, VIEW } from './scene.js';
import { drawInventory } from './inventory.js';
import { drawDialogue, LINES, DIALOGUE_PANEL } from './dialogue.js';
import { HOTSPOTS, hitTest, nextFocus, focusedHotspot, activate } from './hotspots.js';

/** Fresh game state: empty pockets, a dark lamp, the intro line showing. */
export function newGameState() {
  return {
    inventory: [],
    lampLit: false,
    focusIndex: -1,
    dialogueKey: 'intro',
  };
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const state = newGameState();
let hoverId = null;
let startedAt = performance.now();

/** Canvas-space point from a mouse event (the canvas is scaled by CSS). */
function toCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

/** Show a line: update the dialogue panel and the screen-reader status. */
function say(key) {
  state.dialogueKey = key;
  status.textContent = `Elias, the keeper: ${LINES[key]}`;
}

/** Use one hotspot by id and announce what happened. */
function useHotspot(id) {
  const key = activate(state, id);
  say(key);
}

canvas.addEventListener('mousemove', (event) => {
  const p = toCanvasPoint(event);
  const hit = hitTest(p.x, p.y);
  hoverId = hit ? hit.id : null;
  canvas.style.cursor = hit ? 'pointer' : 'default';
  if (hit) status.textContent = `${hit.label}: ${hit.hint}. Click to use it.`;
});

canvas.addEventListener('mouseleave', () => {
  hoverId = null;
  canvas.style.cursor = 'default';
});

canvas.addEventListener('click', (event) => {
  const p = toCanvasPoint(event);
  const hit = hitTest(p.x, p.y);
  if (hit) useHotspot(hit.id);
});

canvas.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    event.preventDefault();
    const i = nextFocus(state);
    const h = HOTSPOTS[i];
    status.textContent = `${h.label}: ${h.hint}. Press Enter to use it.`;
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    const h = focusedHotspot(state);
    if (h) useHotspot(h.id);
  } else if (event.key === 'Escape') {
    state.dialogueKey = 'intro';
    status.textContent = LINES.intro;
  }
});

// The canvas takes keyboard focus on click so Tab and Enter reach it.
canvas.setAttribute('tabindex', '0');
canvas.addEventListener('click', () => canvas.focus());

say('intro');

/** One frame: paint the scene, the dialogue line, and the inventory strip. */
function frame(now) {
  const time = (now - startedAt) / 1000;
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  drawScene(ctx, state, time, hoverId);
  drawDialogue(ctx, LINES[state.dialogueKey], time);
  drawInventory(ctx, state, time);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
