// Puzzle state for The Tide-Locked Observatory: three chained locks, an inventory,
// a stalled-room hint timer, and the rules that connect clue to lock to key.
//
// The chain a player works out:
//   1. The rug repeats three symbols in order (moon, wave, star). The desk drawer
//      carries three symbol dials; set them to the rug's order and it opens on a lens.
//   2. The star chart is too dim to read until the lens is held to it (or the lamp
//      is switched off). Four circled constellations hold 3, 1, 4 and 2 bright
//      stars: the wall safe's keypad code, in chart order.
//   3. The safe holds a crank handle and a tide note. The door's tide dial must
//      match the moon outside the window (a crescent), the crank must be fitted,
//      and only then will turning it draw the bolt.

export const SYMBOLS = ['star', 'moon', 'wave', 'sun'];
export const DRAWER_ORDER = ['moon', 'wave', 'star'];
export const SAFE_CODE = '3142';
export const TIDE_PHASES = ['new', 'crescent', 'half', 'full'];
export const TIDE_TARGET = 'crescent';
export const HINT_STALL_MS = 25000;

export function createState(now = Date.now()) {
  return {
    startedAt: now,
    finishedAt: 0,
    lastProgressAt: now,
    moves: 0,
    hintsUsed: 0,
    panel: null, // null | 'drawer' | 'chart' | 'safe' | 'door'
    dials: [0, 0, 0], // indexes into SYMBOLS
    code: '',
    drawerOpen: false,
    hasLens: false,
    chartRead: false,
    safeOpen: false,
    hasCrank: false,
    crankAttached: false,
    tideIndex: 0,
    lampOn: true,
    escaped: false,
    message: 'The tide has locked the observatory door. Three locks, one room, dawn coming.',
    hover: null,
  };
}

export function progress(state, now = Date.now()) {
  state.lastProgressAt = now;
}

export function say(state, message) {
  state.message = message;
}

export function objective(state) {
  if (state.escaped) return 'Out, before the tide turns.';
  if (!state.drawerOpen) return 'Objective: open the desk drawer.';
  if (!state.chartRead) return 'Objective: read the star chart.';
  if (!state.safeOpen) return 'Objective: open the wall safe.';
  if (!state.crankAttached) return 'Objective: fit the crank to the door.';
  return 'Objective: match the tide dial to the moon, turn the crank.';
}

export function inventory(state) {
  const items = [];
  if (state.hasLens) items.push({ id: 'lens', label: 'Brass lens' });
  if (state.hasCrank && !state.crankAttached) items.push({ id: 'crank', label: 'Crank handle' });
  if (state.crankAttached) items.push({ id: 'crank-fitted', label: 'Crank (fitted)' });
  return items;
}

export function turnDial(state, index, step = 1) {
  state.moves += 1;
  const n = SYMBOLS.length;
  state.dials[index] = (state.dials[index] + step + n) % n;
  return SYMBOLS[state.dials[index]];
}

export function drawerSolved(state) {
  return state.dials.every((dial, i) => SYMBOLS[dial] === DRAWER_ORDER[i]);
}

export function tryDrawer(state, now = Date.now()) {
  if (state.drawerOpen) return 'already';
  if (!drawerSolved(state)) {
    say(state, 'The drawer dials click, but the bolt stays. Something in the room keeps the order.');
    return 'locked';
  }
  state.drawerOpen = true;
  state.hasLens = true;
  progress(state, now);
  say(state, 'The drawer slides open: a brass lens, polished for reading faint charts.');
  return 'opened';
}

export function readChart(state, now = Date.now()) {
  if (!state.hasLens && state.lampOn) {
    say(state, 'The chart is too dim to read by lamplight. You need a lens, or darkness.');
    return 'dim';
  }
  if (!state.chartRead) {
    state.chartRead = true;
    progress(state, now);
  }
  say(state, 'Through the lens, four circled constellations: 3, 1, 4, 2 bright stars, left to right.');
  return 'read';
}

export function pressKey(state, digit) {
  if (state.code.length >= 4) return;
  state.moves += 1;
  state.code += digit;
}

export function trySafe(state, now = Date.now()) {
  if (state.safeOpen) return 'already';
  if (state.code !== SAFE_CODE) {
    state.code = '';
    say(state, 'The keypad buzzes and clears. The chart keeps the count, in its own order.');
    return 'locked';
  }
  state.safeOpen = true;
  state.hasCrank = true;
  progress(state, now);
  say(state, 'The safe swings open: a crank handle, and a note — "the door follows the moon outside."');
  return 'opened';
}

export function turnTideDial(state, step = 1) {
  state.moves += 1;
  const n = TIDE_PHASES.length;
  state.tideIndex = (state.tideIndex + step + n) % n;
  return TIDE_PHASES[state.tideIndex];
}

export function fitCrank(state, now = Date.now()) {
  if (state.crankAttached) return 'already';
  if (!state.hasCrank) {
    say(state, 'An empty crank socket. The handle must be locked away somewhere in the room.');
    return 'missing';
  }
  state.crankAttached = true;
  progress(state, now);
  say(state, 'The crank seats into the socket with a heavy clunk.');
  return 'fitted';
}

export function turnCrank(state, now = Date.now()) {
  if (!state.crankAttached) return fitCrank(state, now);
  if (TIDE_PHASES[state.tideIndex] !== TIDE_TARGET) {
    say(state, 'The crank strains and stops. The tide dial does not match the moon outside.');
    return 'locked';
  }
  state.escaped = true;
  state.finishedAt = now;
  state.panel = null;
  progress(state, now);
  say(state, 'Bolt, tide and moon agree. The door opens on first light.');
  return 'escaped';
}

export function hintReady(state, now = Date.now()) {
  return !state.escaped && now - state.lastProgressAt >= HINT_STALL_MS;
}

export function hintSecondsLeft(state, now = Date.now()) {
  return Math.max(0, Math.ceil((HINT_STALL_MS - (now - state.lastProgressAt)) / 1000));
}

export function takeHint(state, now = Date.now()) {
  if (!hintReady(state, now)) return null;
  state.hintsUsed += 1;
  state.lastProgressAt = now; // a hint restarts the stall timer, so hints stay earned
  if (!state.drawerOpen) return 'Hint: the rug under your feet repeats three symbols, left to right. The drawer dials want that order.';
  if (!state.chartRead) return 'Hint: hold the brass lens to the star chart — or switch the desk lamp off and let the chart glow.';
  if (!state.safeOpen) return 'Hint: count the bright stars in each circled constellation, left to right. That count is the keypad code.';
  if (!state.crankAttached) return 'Hint: the safe held more than a note. Fit what you found into the door socket.';
  return 'Hint: look out of the window. Set the tide dial to that moon, then turn the crank.';
}

export function elapsedSeconds(state, now = Date.now()) {
  const end = state.escaped ? state.finishedAt : now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
