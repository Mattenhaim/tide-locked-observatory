// Screenshot scenes behind ?shot=cover|keypad|tide|escape. Each one puts a real
// game state on screen — the same state a player reaches by playing — so the
// screenshots are honest renders of the game's own code at its best moments:
// the whole room with its locks and clue, the safe keypad mid-entry, the tide
// dial with the crank fitted, and the door open on dawn.

import { say } from './state.js';

export function stageShot(name, state) {
  if (name === 'keypad') {
    state.drawerOpen = true;
    state.hasLens = true;
    state.chartRead = true;
    state.code = '31';
    state.moves = 9;
    state.startedAt -= 141000;
    state.panel = 'safe';
    say(state, 'Three, one… the chart counted it out, left to right.');
    return true;
  }
  if (name === 'tide') {
    state.drawerOpen = true;
    state.hasLens = true;
    state.chartRead = true;
    state.safeOpen = true;
    state.hasCrank = true;
    state.crankAttached = true;
    state.tideIndex = 1; // crescent, matching the window
    state.moves = 16;
    state.startedAt -= 198000;
    state.panel = 'door';
    say(state, 'Crescent, like the moon outside. One turn of the crank…');
    return true;
  }
  if (name === 'escape') {
    state.drawerOpen = true;
    state.hasLens = true;
    state.chartRead = true;
    state.safeOpen = true;
    state.hasCrank = true;
    state.crankAttached = true;
    state.tideIndex = 1;
    state.moves = 17;
    state.escaped = true;
    state.finishedAt = state.startedAt + 214000;
    say(state, 'Bolt, tide and moon agree. The door opens on first light.');
    return true;
  }
  if (name === 'cover') {
    // Mid-game: drawer solved, lens in the inventory, safe and tide door still
    // locked, chart counts showing — every lock and the clue in one frame.
    state.drawerOpen = true;
    state.hasLens = true;
    state.chartRead = true;
    state.moves = 7;
    state.startedAt -= 96000;
    state.lastProgressAt -= 30000;
    say(state, 'Lens in hand, chart read: 3 · 1 · 4 · 2. Now the wall safe.');
    return true;
  }
  return false;
}
