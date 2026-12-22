// Boot, input and the frame loop. Clicks land first on a panel's buttons, then
// on the room's hotspots; every hotspot answers at once — a lock opens its zoom
// panel, a clue object explains itself, the lamp toggles, the cat purrs.

import {
  createState, fitCrank, pressKey, readChart, say, takeHint, tryDrawer, trySafe,
  turnCrank, turnDial, turnTideDial,
} from './state.js';
import { VIEW, drawRoom, hotspotAt } from './room.js';
import { drawEscapeOverlay, drawHud, drawInventoryBar, drawPanel, hudButtons, panelButtons } from './panels.js';
import { stageShot } from './shots.js';
import {
  playBuzz, playCatPurr, playClick, playCrank, playDialTick, playEscapeChord,
  playKeyBeep, playPickup, playUnlock,
} from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

let state = createState();
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) stageShot(shot, state);

function announce() {
  status.textContent = state.message;
}
announce();

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function hit(buttons, x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

function restart() {
  state = createState();
  playClick();
  announce();
}

function askHint() {
  const hint = takeHint(state);
  if (hint) {
    say(state, hint);
    playPickup();
  } else {
    say(state, 'The room only hints once you have been stuck a while. Keep looking.');
    playClick();
  }
  announce();
}

function onPanelButton(id) {
  if (id === 'close' || id === 'close-chart') {
    state.panel = null;
    playClick();
  } else if (id.startsWith('dial-')) {
    turnDial(state, Number(id.slice(5)));
    playDialTick();
  } else if (id === 'try-drawer') {
    const result = tryDrawer(state);
    if (result === 'opened') {
      playUnlock();
      state.panel = null;
    } else playBuzz();
  } else if (id.startsWith('key-')) {
    const label = id.slice(4);
    if (label === 'C') {
      state.code = '';
      playClick();
    } else if (label === '↵') {
      const result = trySafe(state);
      if (result === 'opened') {
        playUnlock();
        state.panel = null;
      } else playBuzz();
    } else {
      pressKey(state, label);
      playKeyBeep(label);
    }
  } else if (id === 'tide-prev' || id === 'tide-next') {
    turnTideDial(state, id === 'tide-next' ? 1 : -1);
    playDialTick();
  } else if (id === 'turn-crank') {
    const wasAttached = state.crankAttached;
    const result = turnCrank(state);
    if (result === 'escaped') {
      playCrank();
      playEscapeChord();
    } else if (result === 'fitted') {
      playUnlock();
    } else if (wasAttached) {
      playCrank();
      playBuzz();
    } else playBuzz();
  }
  announce();
}

function onHotspot(id) {
  state.moves += 1;
  if (id === 'drawer') {
    if (state.drawerOpen) say(state, 'The drawer is open and empty. The lens was its only secret.');
    else state.panel = 'drawer';
    playClick();
  } else if (id === 'chart') {
    readChart(state);
    state.panel = 'chart';
    playClick();
  } else if (id === 'safe') {
    if (state.safeOpen) say(state, 'The safe is open. Its note is already in your head: the door follows the moon.');
    else state.panel = 'safe';
    playClick();
  } else if (id === 'door') {
    if (state.escaped) say(state, 'Dawn, sea air, and a door that will never lock you in again.');
    else state.panel = 'door';
    playClick();
  } else if (id === 'window') {
    say(state, 'Outside: sea, first grey light, and a crescent moon. Remember that moon.');
    playClick();
  } else if (id === 'lamp') {
    state.lampOn = !state.lampOn;
    say(state, state.lampOn
      ? 'Lamplight again. The star chart fades back into the wall.'
      : 'Darkness — and on the wall, the star chart begins to glow.');
    playClick();
  } else if (id === 'telescope') {
    say(state, 'The telescope is aimed at the crescent moon, as if it had been waiting for you to notice.');
    playClick();
  } else if (id === 'books') {
    say(state, 'Tide tables, star atlases, a cookbook. Nothing hidden, unless the cat is lying on it.');
    playClick();
  } else if (id === 'rug') {
    say(state, 'Woven into the rug, over and over: moon, wave, star. Moon, wave, star.');
    playClick();
  } else if (id === 'cat') {
    say(state, 'The cat opens one eye, judges your progress, and goes back to sleep.');
    playCatPurr();
  }
  announce();
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGameCoords(event);
  const spot = state.panel ? null : hotspotAt(x, y);
  state.hover = spot ? spot.id : null;
  canvas.style.cursor = state.panel || spot || y < 54 ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGameCoords(event);
  const hud = hit(hudButtons(), x, y);
  if (hud) {
    if (hud.id === 'hint') askHint();
    else restart();
    return;
  }
  if (state.panel) {
    const pressed = hit(panelButtons(state), x, y);
    if (pressed) onPanelButton(pressed.id);
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) onHotspot(spot.id);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    state.panel = null;
    playClick();
  } else if (event.key === 'r' || event.key === 'R') {
    restart();
  } else if (event.key === 'h' || event.key === 'H') {
    askHint();
  } else if (state.panel === 'safe' && /^[0-9]$/.test(event.key)) {
    pressKey(state, event.key);
    playKeyBeep(event.key);
  } else if (state.panel === 'safe' && event.key === 'Enter') {
    onPanelButton('key-↵');
  } else if (state.panel === 'safe' && event.key === 'Backspace') {
    state.code = state.code.slice(0, -1);
    playClick();
  } else if (state.panel === 'door' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
    turnTideDial(state, event.key === 'ArrowRight' ? 1 : -1);
    playDialTick();
  }
  announce();
});

function frame(time) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawRoom(ctx, state, time);
  drawHud(ctx, state);
  drawInventoryBar(ctx, state);
  if (state.panel) drawPanel(ctx, state);
  if (state.escaped) drawEscapeOverlay(ctx, state);
  window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);
