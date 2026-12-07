// hotspots.js — the three things in the scene the keeper can use.
// One job: where the hotspots are, what happens when one is used, and which
// one the keyboard is pointing at. All drawing of the markers lives in scene.js.

// Hotspot positions are in the game's 1280x720 canvas space.
export const HOTSPOTS = [
  {
    id: 'telescope',
    label: 'Brass Telescope',
    hint: 'Look out to sea',
    x: 700, y: 450, r: 46,
    item: 'telescope',
  },
  {
    id: 'key',
    label: 'Rusted Key',
    hint: 'Take the key',
    x: 955, y: 450, r: 40,
    item: 'key',
  },
  {
    id: 'lamp',
    label: 'The Lamp',
    hint: 'Light the lamp',
    x: 1012, y: 168, r: 52,
    item: null,
  },
];

/** The hotspot under a canvas point, or null. Nearest wins on overlap. */
export function hitTest(x, y) {
  let best = null;
  let bestD = Infinity;
  for (const h of HOTSPOTS) {
    const d = Math.hypot(x - h.x, y - h.y);
    if (d <= h.r && d < bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}

/** Move keyboard focus to the next hotspot (Tab). Returns the new index. */
export function nextFocus(state) {
  state.focusIndex = (state.focusIndex + 1) % HOTSPOTS.length;
  return state.focusIndex;
}

/** The hotspot the keyboard is currently pointing at, or null. */
export function focusedHotspot(state) {
  return state.focusIndex >= 0 ? HOTSPOTS[state.focusIndex] : null;
}

/**
 * Use a hotspot. Mutates state (inventory, lamp) and returns the dialogue
 * key main.js should show. The lamp only lights once the key is carried.
 */
export function activate(state, id) {
  if (id === 'telescope') {
    if (state.inventory.includes('telescope')) return 'telescopeAgain';
    state.inventory.push('telescope');
    return 'telescope';
  }
  if (id === 'key') {
    if (state.inventory.includes('key')) return 'keyAgain';
    state.inventory.push('key');
    return 'key';
  }
  if (id === 'lamp') {
    if (state.lampLit) return 'lampAgain';
    if (!state.inventory.includes('key')) return 'lampLocked';
    state.lampLit = true;
    return 'lampLit';
  }
  return 'intro';
}
