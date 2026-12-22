// Everything around the room: the title and objective bar, the inventory strip,
// the zoom panels for each lock (symbol dials, star chart, keypad, tide dial),
// and the escape screen. Button rectangles are computed once and shared by the
// drawing code and the click handling, so what is drawn is what is clickable.

import { SYMBOLS, TIDE_PHASES, elapsedSeconds, formatClock, hintReady, hintSecondsLeft, inventory, objective } from './state.js';
import { drawMoonPhase, drawSymbol } from './room.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function button(ctx, rect, label, options = {}) {
  const { fill = '#24343e', stroke = '#c9a45c', color = '#f6e3ae', font = '600 16px system-ui, sans-serif' } = options;
  ctx.fillStyle = fill;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 6);
  ctx.textAlign = 'left';
}

export function hudButtons() {
  return [
    { id: 'hint', x: 1012, y: 10, w: 118, h: 36 },
    { id: 'restart', x: 1142, y: 10, w: 118, h: 36 },
  ];
}

export function drawHud(ctx, state, now = Date.now()) {
  ctx.fillStyle = '#0d171f';
  ctx.fillRect(0, 0, 1280, 54);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, 54, 1280, 2);
  ctx.fillStyle = '#f6e3ae';
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText('The Tide-Locked Observatory', 22, 35);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#cfe0ea';
  ctx.fillText(objective(state), 368, 34);
  ctx.fillStyle = '#9fb6c4';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`⏱ ${formatClock(elapsedSeconds(state, now))}   moves ${state.moves}`, 806, 34);
  const [hintRect, restartRect] = hudButtons();
  const ready = hintReady(state, now);
  button(ctx, hintRect, ready ? '💡 Hint' : `Hint in ${hintSecondsLeft(state, now)}s`, {
    fill: ready ? '#5d472a' : '#1a2831',
    color: ready ? '#ffe9a8' : '#7e97a6',
    font: '600 14px system-ui, sans-serif',
  });
  button(ctx, restartRect, '↺ Restart', { font: '600 14px system-ui, sans-serif' });
}

function drawItemIcon(ctx, id, cx, cy) {
  if (id === 'lens') {
    ctx.beginPath(); ctx.arc(cx - 4, cy - 4, 17, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(170,215,235,0.35)'; ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + 9, cy + 9); ctx.lineTo(cx + 24, cy + 24); ctx.stroke();
  } else {
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy + 14); ctx.lineTo(cx + 8, cy - 14); ctx.lineTo(cx + 8, cy + 12);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 8, cy + 18, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#7a3b2e'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx - 20, cy + 14, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#24343e'; ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.stroke();
  }
}

export function drawInventoryBar(ctx, state) {
  ctx.fillStyle = '#0d171f';
  ctx.fillRect(0, 620, 1280, 100);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, 620, 1280, 2);
  ctx.fillStyle = '#9fb6c4';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('INVENTORY', 22, 646);
  const items = inventory(state);
  for (let slot = 0; slot < 3; slot += 1) {
    const x = 22 + slot * 118;
    const y = 654;
    ctx.fillStyle = '#16242e';
    roundRect(ctx, x, y, 106, 56, 9); ctx.fill();
    ctx.strokeStyle = items[slot] ? '#ffd977' : 'rgba(159,182,196,0.35)';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, 106, 56, 9); ctx.stroke();
    if (items[slot]) {
      drawItemIcon(ctx, items[slot].id, x + 30, y + 27);
      ctx.fillStyle = '#f6e3ae';
      ctx.font = '600 13px system-ui, sans-serif';
      const words = items[slot].label.split(' ');
      words.forEach((word, i) => ctx.fillText(word, x + 58, y + 24 + i * 16));
    } else {
      ctx.fillStyle = 'rgba(159,182,196,0.45)';
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText('empty', x + 34, y + 33);
    }
  }
  // The room's voice: one line of narration, wrapped by hand to two lines.
  ctx.fillStyle = '#e8f0f4';
  ctx.font = '16px Georgia, serif';
  const words = state.message.split(' ');
  const lines = [''];
  for (const word of words) {
    const trial = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (ctx.measureText(trial).width > 760 && lines.length < 2) lines.push(word);
    else lines[lines.length - 1] = trial;
  }
  lines.forEach((line, i) => ctx.fillText(line, 396, 662 + i * 24));
  ctx.fillStyle = '#7e97a6';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Click the room to search it · number keys work the keypad · Esc closes a panel', 396, 706);
}

const PANEL = { x: 340, y: 108, w: 600, h: 452 };

export function panelButtons(state) {
  if (!state.panel) return [];
  const buttons = [{ id: 'close', x: PANEL.x + PANEL.w - 56, y: PANEL.y + 14, w: 42, h: 42 }];
  if (state.panel === 'drawer') {
    for (let i = 0; i < 3; i += 1) {
      buttons.push({ id: `dial-${i}`, x: PANEL.x + 92 + i * 168, y: PANEL.y + 150, w: 128, h: 128 });
    }
    buttons.push({ id: 'try-drawer', x: PANEL.x + 190, y: PANEL.y + 344, w: 220, h: 54 });
  } else if (state.panel === 'safe') {
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'];
    labels.forEach((label, i) => {
      buttons.push({
        id: `key-${label}`,
        x: PANEL.x + 168 + (i % 3) * 96,
        y: PANEL.y + 150 + Math.floor(i / 3) * 66,
        w: 84,
        h: 56,
      });
    });
  } else if (state.panel === 'door') {
    buttons.push({ id: 'tide-prev', x: PANEL.x + 70, y: PANEL.y + 196, w: 64, h: 64 });
    buttons.push({ id: 'tide-next', x: PANEL.x + PANEL.w - 134, y: PANEL.y + 196, w: 64, h: 64 });
    buttons.push({ id: 'turn-crank', x: PANEL.x + 170, y: PANEL.y + 344, w: 260, h: 56 });
  } else if (state.panel === 'chart') {
    buttons.push({ id: 'close-chart', x: PANEL.x + 210, y: PANEL.y + 356, w: 180, h: 50 });
  }
  return buttons;
}

function panelShell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(6,12,17,0.68)';
  ctx.fillRect(0, 54, 1280, 566);
  const body = ctx.createLinearGradient(PANEL.x, PANEL.y, PANEL.x, PANEL.y + PANEL.h);
  body.addColorStop(0, '#22333f');
  body.addColorStop(1, '#16242e');
  ctx.fillStyle = body;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.stroke();
  ctx.fillStyle = '#f6e3ae';
  ctx.font = '700 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, PANEL.x + PANEL.w / 2, PANEL.y + 52);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#cfe0ea';
  ctx.fillText(subtitle, PANEL.x + PANEL.w / 2, PANEL.y + 82);
  ctx.textAlign = 'left';
  button(ctx, { x: PANEL.x + PANEL.w - 56, y: PANEL.y + 14, w: 42, h: 42 }, '✕');
}

function drawDrawerPanel(ctx, state) {
  panelShell(ctx, 'Desk Drawer', 'Three symbol dials. Click a dial to turn it.');
  const buttons = panelButtons(state);
  state.dials.forEach((dial, i) => {
    const rect = buttons.find((b) => b.id === `dial-${i}`);
    ctx.beginPath();
    ctx.arc(rect.x + rect.w / 2, rect.y + rect.h / 2, 60, 0, Math.PI * 2);
    ctx.fillStyle = '#101c24'; ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath();
    ctx.arc(rect.x + rect.w / 2, rect.y + rect.h / 2, 48, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(201,164,92,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    drawSymbol(ctx, SYMBOLS[dial], rect.x + rect.w / 2, rect.y + rect.h / 2, 76, '#ffd977');
    ctx.fillStyle = '#9fb6c4';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(SYMBOLS[dial].toUpperCase(), rect.x + rect.w / 2, rect.y + rect.h + 26);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#cfe0ea';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Something woven in this room keeps the order…', PANEL.x + PANEL.w / 2, PANEL.y + 330);
  ctx.textAlign = 'left';
  button(ctx, buttons.find((b) => b.id === 'try-drawer'), 'Try the drawer', { fill: '#5d472a', font: '700 18px system-ui, sans-serif' });
}

function drawChartPanel(ctx, state) {
  panelShell(ctx, 'Star Chart', state.chartRead ? 'Four circled constellations, left to right.' : 'Faint ink, bright stars, no numbers yet.');
  const groups = [
    { label: 'I', count: 3, points: [[0, 52], [44, 8], [92, 60]] },
    { label: 'II', count: 1, points: [[48, 32]] },
    { label: 'III', count: 4, points: [[0, 68], [32, 16], [68, 48], [96, 4]] },
    { label: 'IV', count: 2, points: [[16, 60], [80, 16]] },
  ];
  groups.forEach((group, gi) => {
    const gx = PANEL.x + 52 + gi * 132;
    const gy = PANEL.y + 128;
    ctx.strokeStyle = 'rgba(246,227,174,0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(gx + 48, gy + 40, 56, 68, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190,220,240,0.7)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    group.points.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(gx + px, gy + py); else ctx.lineTo(gx + px, gy + py);
    });
    ctx.stroke();
    for (const [px, py] of group.points) drawSymbol(ctx, 'star', gx + px, gy + py, 34, '#ffe9a8');
    ctx.fillStyle = '#f6e3ae';
    ctx.font = '600 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(group.label, gx + 48, gy + 140);
    if (state.chartRead) {
      ctx.font = '700 34px Georgia, serif';
      ctx.fillStyle = '#ffd977';
      ctx.fillText(String(group.count), gx + 48, gy + 184);
    }
    ctx.textAlign = 'left';
  });
  if (state.chartRead) {
    ctx.fillStyle = '#cfe0ea';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('3 · 1 · 4 · 2 — a count looking for a keypad.', PANEL.x + PANEL.w / 2, PANEL.y + 344);
    ctx.textAlign = 'left';
  }
  button(ctx, panelButtons(state).find((b) => b.id === 'close-chart'), 'Step back');
}

function drawSafePanel(ctx, state) {
  panelShell(ctx, 'Wall Safe', 'A four-digit keypad. The room has already told you the count.');
  for (let i = 0; i < 4; i += 1) {
    const x = PANEL.x + 216 + i * 48;
    ctx.fillStyle = '#0d171f';
    roundRect(ctx, x, PANEL.y + 102, 40, 40, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,92,0.8)';
    ctx.lineWidth = 2;
    roundRect(ctx, x, PANEL.y + 102, 40, 40, 8); ctx.stroke();
    ctx.fillStyle = '#ffd977';
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.code[i] ? '●' : '·', x + 20, PANEL.y + 130);
    ctx.textAlign = 'left';
  }
  for (const rect of panelButtons(state)) {
    if (!rect.id.startsWith('key-')) continue;
    const label = rect.id.slice(4);
    button(ctx, rect, label, {
      fill: label === '↵' ? '#5d472a' : '#1a2831',
      font: '700 22px system-ui, sans-serif',
    });
  }
}

function drawDoorPanel(ctx, state) {
  panelShell(ctx, 'Tide Door', 'Set the dial to the moon outside, fit the crank, turn.');
  const cx = PANEL.x + PANEL.w / 2;
  const cy = PANEL.y + 228;
  ctx.beginPath(); ctx.arc(cx, cy, 104, 0, Math.PI * 2);
  ctx.fillStyle = '#101c24'; ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 5; ctx.stroke();
  TIDE_PHASES.forEach((phase, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 2;
    const px = cx + Math.cos(a) * 68;
    const py = cy + Math.sin(a) * 68;
    drawMoonPhase(ctx, phase, px, py, 26, '#f6e3ae', '#24343e');
    if (i === state.tideIndex) {
      ctx.beginPath(); ctx.arc(px, py, 34, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd977'; ctx.lineWidth = 4; ctx.stroke();
    }
  });
  ctx.fillStyle = 'rgba(13,23,31,0.88)';
  roundRect(ctx, cx - 62, cy - 17, 124, 34, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.7)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, cx - 62, cy - 17, 124, 34, 9); ctx.stroke();
  ctx.fillStyle = '#f6e3ae';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(TIDE_PHASES[state.tideIndex].toUpperCase(), cx, cy + 6);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#cfe0ea';
  ctx.fillText(state.crankAttached ? 'Crank fitted. The bolt is listening.' : state.hasCrank ? 'You hold the crank handle.' : 'The crank socket is empty.', cx, PANEL.y + 330);
  ctx.textAlign = 'left';
  const buttons = panelButtons(state);
  button(ctx, buttons.find((b) => b.id === 'tide-prev'), '‹', { font: '700 34px system-ui, sans-serif' });
  button(ctx, buttons.find((b) => b.id === 'tide-next'), '›', { font: '700 34px system-ui, sans-serif' });
  button(ctx, buttons.find((b) => b.id === 'turn-crank'), state.crankAttached ? 'Turn the crank' : 'Fit the crank', {
    fill: '#5d472a',
    font: '700 18px system-ui, sans-serif',
  });
}

export function drawPanel(ctx, state) {
  if (state.panel === 'drawer') drawDrawerPanel(ctx, state);
  else if (state.panel === 'chart') drawChartPanel(ctx, state);
  else if (state.panel === 'safe') drawSafePanel(ctx, state);
  else if (state.panel === 'door') drawDoorPanel(ctx, state);
}

export function drawEscapeOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20,26,24,0.38)';
  ctx.fillRect(0, 54, 1280, 566);
  const x = 120; const y = 168; const w = 560; const h = 300;
  ctx.fillStyle = 'rgba(13,23,31,0.94)';
  roundRect(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = '#ffd977';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 20); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText('You escaped.', x + w / 2, y + 76);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#e8f0f4';
  ctx.fillText('The tide lets go of the door, the cat sleeps on,', x + w / 2, y + 122);
  ctx.fillText('and first light does the rest.', x + w / 2, y + 150);
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillStyle = '#f6e3ae';
  ctx.fillText(`Time ${formatClock(elapsedSeconds(state))}   ·   Moves ${state.moves}   ·   Hints ${state.hintsUsed}`, x + w / 2, y + 202);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#9fb6c4';
  ctx.fillText('Press R or Restart to lock yourself in again.', x + w / 2, y + 244);
  ctx.textAlign = 'left';
}
