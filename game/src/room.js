// The room itself, drawn in one frame: arched window and crescent moon, star chart,
// desk with its symbol-dial drawer, wall safe with keypad, tide door, rug whose
// repeated symbols are the first clue, and a cat asleep through all of it.

export const VIEW = { width: 1280, height: 720 };

export const HOTSPOTS = [
  { id: 'window', label: 'Window — a crescent moon', x: 76, y: 92, w: 214, h: 286 },
  { id: 'chart', label: 'Star chart', x: 362, y: 100, w: 228, h: 232 },
  { id: 'books', label: 'Bookshelf', x: 606, y: 128, w: 122, h: 338 },
  { id: 'safe', label: 'Wall safe — keypad lock', x: 758, y: 206, w: 176, h: 196 },
  { id: 'drawer', label: 'Desk drawer — symbol dials', x: 148, y: 466, w: 228, h: 84 },
  { id: 'lamp', label: 'Desk lamp', x: 96, y: 356, w: 74, h: 112 },
  { id: 'telescope', label: 'Telescope', x: 300, y: 330, w: 150, h: 210 },
  { id: 'rug', label: 'Rug — moon, wave, star', x: 438, y: 540, w: 412, h: 74 },
  { id: 'cat', label: 'Cat (asleep)', x: 612, y: 548, w: 118, h: 52 },
  { id: 'door', label: 'Tide door — dial and crank', x: 978, y: 92, w: 214, h: 508 },
];

export function hotspotAt(x, y) {
  // Later hotspots sit on top of earlier ones (the cat sleeps on the rug).
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSymbol(ctx, symbol, cx, cy, size, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.09);
  ctx.lineCap = 'round';
  if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.5, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(cx + size * 0.34, cy, size * 0.42, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? size * 0.55 : size * 0.24;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'wave') {
    for (const dy of [-0.22, 0.14]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i += 1) {
        const px = cx - size * 0.55 + (i / 24) * size * 1.1;
        const py = cy + dy * size + Math.sin((i / 24) * Math.PI * 2) * size * 0.13;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === 'sun') {
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.3, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * size * 0.42, cy + Math.sin(a) * size * 0.42);
      ctx.lineTo(cx + Math.cos(a) * size * 0.62, cy + Math.sin(a) * size * 0.62);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawMoonPhase(ctx, phase, cx, cy, r, lit, dark) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = dark;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = lit;
  if (phase === 'full') {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  } else if (phase === 'half') {
    ctx.fillRect(cx, cy - r, r, r * 2);
  } else if (phase === 'crescent') {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(cx + r * 0.52, cy - r * 0.14, r * 0.86, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(240,220,170,0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawWallsAndFloor(ctx, state) {
  const wall = ctx.createLinearGradient(0, 54, 0, 620);
  wall.addColorStop(0, state.lampOn ? '#24343e' : '#16222b');
  wall.addColorStop(0.72, state.lampOn ? '#1d2c35' : '#121d25');
  wall.addColorStop(1, '#15222a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 54, 1280, 566);
  // Wallpaper diamonds, faint enough to read as pattern, not noise.
  ctx.fillStyle = 'rgba(214,178,106,0.07)';
  for (let x = 30; x < 1280; x += 56) {
    for (let y = 86; y < 452; y += 56) {
      ctx.save();
      ctx.translate(x + ((y / 56) % 2) * 28, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }
  }
  ctx.fillStyle = '#10202a';
  ctx.fillRect(0, 452, 1280, 14);
  ctx.fillStyle = 'rgba(214,178,106,0.35)';
  ctx.fillRect(0, 452, 1280, 2);
  // Floorboards in perspective.
  const floor = ctx.createLinearGradient(0, 466, 0, 620);
  floor.addColorStop(0, '#3a2c22');
  floor.addColorStop(1, '#241a13');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 466, 1280, 154);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i += 1) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 62, 466);
    ctx.lineTo(640 + i * 118, 620);
    ctx.stroke();
  }
  for (const y of [492, 526, 568]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
}

function drawWindow(ctx, state, time) {
  const x = 76; const y = 92; const w = 214; const h = 286;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, state.escaped ? '#7d94a8' : '#0b1c30');
  sky.addColorStop(0.62, state.escaped ? '#c9b18a' : '#12314a');
  sky.addColorStop(1, state.escaped ? '#e8c795' : '#17506b');
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.clip();
  for (let i = 0; i < 46; i += 1) {
    const sx = x + 12 + ((i * 137 + 41) % (w - 24));
    const sy = y + 18 + ((i * 89 + 23) % 190);
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(time / 900 + i * 1.7));
    ctx.fillStyle = `rgba(255,246,214,${state.escaped ? tw * 0.25 : tw})`;
    ctx.fillRect(sx, sy, 2.2, 2.2);
  }
  // The moon the tide dial must match: a crescent, large and unmissable.
  const glow = ctx.createRadialGradient(x + 148, y + 92, 6, x + 148, y + 92, 86);
  glow.addColorStop(0, 'rgba(250,230,180,0.5)');
  glow.addColorStop(1, 'rgba(250,230,180,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, 210);
  drawMoonPhase(ctx, 'crescent', x + 148, y + 92, 40, '#f6e3ae', state.escaped ? '#9db2c0' : '#10283f');
  // Sea and tide line.
  ctx.fillStyle = state.escaped ? '#5d7d8c' : '#0d3349';
  ctx.fillRect(x, y + h - 58, w, 58);
  ctx.strokeStyle = 'rgba(190,225,235,0.55)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    for (let i = 0; i <= 28; i += 1) {
      const px = x + (i / 28) * w;
      const py = y + h - 50 + row * 16 + Math.sin(i * 0.9 + time / 650 + row) * 2.4;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#6d5230';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 28); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 196); ctx.lineTo(x + w, y + 196); ctx.stroke();
  ctx.fillStyle = '#54401f';
  ctx.fillRect(x - 10, y + h, w + 20, 12);
}

const CONSTELLATIONS = [
  { label: 'I', count: 3, points: [[0, 26], [22, 4], [46, 30]] },
  { label: 'II', count: 1, points: [[24, 16]] },
  { label: 'III', count: 4, points: [[0, 34], [16, 8], [34, 24], [48, 2]] },
  { label: 'IV', count: 2, points: [[8, 30], [40, 8]] },
];

function drawStarChart(ctx, state) {
  const x = 362; const y = 100; const w = 228; const h = 232;
  ctx.fillStyle = '#5a4326';
  roundRect(ctx, x - 8, y - 8, w + 16, h + 16, 8); ctx.fill();
  const board = ctx.createLinearGradient(x, y, x, y + h);
  board.addColorStop(0, '#142b3d');
  board.addColorStop(1, '#0e2233');
  ctx.fillStyle = board;
  roundRect(ctx, x, y, w, h, 5); ctx.fill();
  const bright = state.chartRead || !state.lampOn;
  ctx.fillStyle = '#e8d5a8';
  ctx.font = '600 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('STAR CHART', x + w / 2, y + 30);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = 'rgba(232,213,168,0.75)';
  ctx.fillText(bright ? 'circled stars, left to right' : 'too dim by lamplight…', x + w / 2, y + 50);
  CONSTELLATIONS.forEach((group, gi) => {
    const gx = x + 18 + gi * 52;
    const gy = y + 86;
    ctx.strokeStyle = bright ? 'rgba(246,227,174,0.9)' : 'rgba(160,175,190,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(gx + 24, gy + 20, 27, 34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = bright ? 'rgba(190,220,240,0.65)' : 'rgba(150,165,180,0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    group.points.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(gx + px, gy + py); else ctx.lineTo(gx + px, gy + py);
    });
    ctx.stroke();
    for (const [px, py] of group.points) {
      drawSymbol(ctx, 'star', gx + px, gy + py, bright ? 17 : 12, bright ? '#ffe9a8' : 'rgba(190,205,220,0.5)');
    }
    ctx.fillStyle = bright ? '#f6e3ae' : 'rgba(200,210,220,0.55)';
    ctx.font = '600 15px Georgia, serif';
    ctx.fillText(group.label, gx + 24, gy + 78);
    if (state.chartRead) {
      ctx.font = '700 22px Georgia, serif';
      ctx.fillStyle = '#ffd977';
      ctx.fillText(String(group.count), gx + 24, gy + 106);
    }
  });
  // Faint field stars so the board reads as a chart, not a diagram.
  ctx.fillStyle = 'rgba(220,235,245,0.35)';
  for (let i = 0; i < 34; i += 1) {
    ctx.fillRect(x + 12 + ((i * 53) % (w - 24)), y + 62 + ((i * 37) % (h - 84)), 1.8, 1.8);
  }
  ctx.textAlign = 'left';
}

function drawBookshelf(ctx) {
  const x = 606; const y = 128; const w = 122; const h = 338;
  ctx.fillStyle = '#4a3620';
  roundRect(ctx, x, y, w, h, 6); ctx.fill();
  const spineColors = ['#7a3b2e', '#2e5a6b', '#6b5a2e', '#44583a', '#5d3a5e', '#8a5a33', '#33506e'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const sy = y + 18 + shelf * 108;
    let bx = x + 12;
    for (let i = 0; i < 7; i += 1) {
      const bw = 11 + ((i * 7 + shelf * 3) % 6);
      const bh = 72 + ((i * 11 + shelf * 5) % 16);
      ctx.fillStyle = spineColors[(i + shelf * 2) % spineColors.length];
      ctx.fillRect(bx, sy + 88 - bh, bw, bh);
      ctx.fillStyle = 'rgba(246,227,174,0.65)';
      ctx.fillRect(bx + 2, sy + 96 - bh, bw - 4, 2);
      bx += bw + 3;
    }
    ctx.fillStyle = '#5f472a';
    ctx.fillRect(x + 6, sy + 88, w - 12, 8);
  }
  // Plant on top, leaves catching the lamplight.
  ctx.fillStyle = '#8a4a33';
  ctx.beginPath();
  ctx.moveTo(x + 42, y); ctx.lineTo(x + 82, y); ctx.lineTo(x + 76, y - 26); ctx.lineTo(x + 48, y - 26);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4d7a4a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i += 1) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42;
    ctx.beginPath();
    ctx.moveTo(x + 62, y - 24);
    ctx.quadraticCurveTo(x + 62 + Math.cos(a) * 22, y - 24 + Math.sin(a) * 30, x + 62 + Math.cos(a) * 38, y - 18 + Math.sin(a) * 44);
    ctx.stroke();
  }
}

function drawSafe(ctx, state) {
  const x = 758; const y = 206; const w = 176; const h = 196;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, x + 8, y + 12, w, h, 14); ctx.fill();
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#3d4a52');
  body.addColorStop(0.5, '#2b363e');
  body.addColorStop(1, '#1f292f');
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  roundRect(ctx, x + 10, y + 10, w - 20, h - 20, 10); ctx.stroke();
  ctx.fillStyle = '#e8d5a8';
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WALL SAFE', x + w / 2, y + 36);
  if (state.safeOpen) {
    ctx.fillStyle = '#0d151a';
    roundRect(ctx, x + 26, y + 52, w - 52, 96, 8); ctx.fill();
    ctx.fillStyle = '#f6e3ae';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(state.hasCrank ? 'crank taken' : 'open', x + w / 2 - 6, y + 104);
    // Swung door edge.
    ctx.fillStyle = '#46545e';
    ctx.fillRect(x + w - 16, y + 24, 12, h - 48);
  } else {
    // Keypad: twelve keys, readable even at contact-sheet size.
    const kx = x + 42; const ky = y + 54; const kw = 28; const kh = 24; const gap = 6;
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        const label = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'][row * 3 + col];
        ctx.fillStyle = '#151f26';
        roundRect(ctx, kx + col * (kw + gap), ky + row * (kh + gap), kw, kh, 5); ctx.fill();
        ctx.strokeStyle = 'rgba(201,164,92,0.7)';
        ctx.lineWidth = 1.4;
        roundRect(ctx, kx + col * (kw + gap), ky + row * (kh + gap), kw, kh, 5); ctx.stroke();
        ctx.fillStyle = '#f0dcb0';
        ctx.font = '700 14px system-ui, sans-serif';
        ctx.fillText(label, kx + col * (kw + gap) + kw / 2, ky + row * (kh + gap) + 17);
      }
    }
  }
  ctx.textAlign = 'left';
}

function drawDesk(ctx, state, time) {
  const x = 90; const y = 430; const w = 340;
  // Lamp glow first, so it washes the desk and chart edge.
  if (state.lampOn) {
    const flicker = 0.92 + 0.08 * Math.sin(time / 140) * Math.sin(time / 47);
    const glow = ctx.createRadialGradient(132, 392, 8, 132, 392, 300 * flicker);
    glow.addColorStop(0, 'rgba(255,205,120,0.34)');
    glow.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 110, 640, 510);
  }
  ctx.fillStyle = '#4f3a22';
  ctx.fillRect(x, y, w, 18);
  ctx.fillStyle = '#63492b';
  ctx.fillRect(x, y, w, 6);
  ctx.fillStyle = '#3d2c19';
  ctx.fillRect(x + 14, y + 18, 22, 152);
  ctx.fillRect(x + w - 36, y + 18, 22, 152);
  // Papers and an ink pot.
  ctx.save();
  ctx.translate(300, y - 4);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#e9dfc8';
  ctx.fillRect(-52, -10, 104, 14);
  ctx.strokeStyle = 'rgba(90,70,40,0.6)';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.moveTo(-42, -5 + i * 4); ctx.lineTo(34 - i * 9, -5 + i * 4); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#1d2c35';
  roundRect(ctx, 382, y - 16, 26, 18, 4); ctx.fill();
  // Drawer front with its three symbol dials.
  const dx = 148; const dy = 466; const dw = 228; const dh = 84;
  ctx.fillStyle = state.drawerOpen ? '#2c2013' : '#573f24';
  roundRect(ctx, dx, dy, dw, dh, 8); ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2.5;
  roundRect(ctx, dx + 6, dy + 6, dw - 12, dh - 12, 6); ctx.stroke();
  if (state.drawerOpen) {
    ctx.fillStyle = '#171008';
    roundRect(ctx, dx + 16, dy + 14, dw - 32, dh - 28, 6); ctx.fill();
    ctx.fillStyle = '#f6e3ae';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.hasLens ? 'open — lens taken' : 'open', dx + dw / 2, dy + dh / 2 + 5);
    ctx.textAlign = 'left';
  } else {
    const symbols = ['star', 'moon', 'wave', 'sun'];
    state.dials.forEach((dial, i) => {
      const cx = dx + 52 + i * 62;
      const cy = dy + dh / 2;
      ctx.beginPath(); ctx.arc(cx, cy, 25, 0, Math.PI * 2);
      ctx.fillStyle = '#1d2c35'; ctx.fill();
      ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.stroke();
      drawSymbol(ctx, symbols[dial], cx, cy, 34, '#ffd977');
    });
  }
  // Lamp: stem, shade, warm bulb.
  ctx.strokeStyle = '#8a6a35';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(132, y); ctx.lineTo(132, 392); ctx.stroke();
  ctx.fillStyle = '#8a6a35';
  ctx.beginPath(); ctx.ellipse(132, y + 2, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = state.lampOn ? '#d99a4a' : '#6d5230';
  ctx.beginPath();
  ctx.moveTo(98, 396); ctx.lineTo(166, 396); ctx.lineTo(148, 356); ctx.lineTo(116, 356);
  ctx.closePath(); ctx.fill();
  if (state.lampOn) {
    ctx.beginPath(); ctx.arc(132, 398, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe6ae'; ctx.fill();
  }
}

function drawTelescope(ctx) {
  ctx.save();
  ctx.translate(372, 402);
  ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -16, 0, 16);
  tube.addColorStop(0, '#c9a45c');
  tube.addColorStop(0.5, '#8a6a35');
  tube.addColorStop(1, '#5f472a');
  ctx.fillStyle = tube;
  roundRect(ctx, -96, -15, 192, 30, 12); ctx.fill();
  ctx.fillStyle = '#3d2c19';
  ctx.fillRect(58, -18, 16, 36);
  ctx.fillRect(-104, -10, 14, 20);
  ctx.restore();
  ctx.strokeStyle = '#54401f';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (const dx of [-52, 0, 52]) {
    ctx.beginPath(); ctx.moveTo(372, 428); ctx.lineTo(372 + dx, 552); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(372, 424, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#8a6a35'; ctx.fill();
}

function drawRugAndCat(ctx, time) {
  const x = 438; const y = 540; const w = 412; const h = 74;
  ctx.fillStyle = '#5e2f35';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  roundRect(ctx, x + 8, y + 8, w - 16, h - 16, 8); ctx.stroke();
  // The first clue, woven in plain sight and repeated: moon, wave, star.
  const order = ['moon', 'wave', 'star'];
  for (let repeat = 0; repeat < 3; repeat += 1) {
    order.forEach((symbol, i) => {
      drawSymbol(ctx, symbol, x + 58 + repeat * 132 + i * 44, y + h / 2, 30, '#e8c98a');
    });
  }
  // Cat asleep on the rug, breathing slowly, tail tip twitching.
  const cx = 668; const cy = 578;
  const breathe = Math.sin(time / 1100) * 1.6;
  ctx.fillStyle = '#2b2f36';
  ctx.beginPath(); ctx.ellipse(cx, cy, 52, 21 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx - 46, cy - 8, 19, 0, Math.PI * 2); ctx.fill();
  for (const ear of [-58, -36]) {
    ctx.beginPath();
    ctx.moveTo(cx + ear, cy - 22); ctx.lineTo(cx + ear + 7, cy - 36); ctx.lineTo(cx + ear + 14, cy - 20);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#2b2f36';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 48, cy + 8);
  ctx.quadraticCurveTo(cx + 82, cy + 16, cx + 78 + Math.sin(time / 700) * 5, cy - 8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(246,227,174,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx - 52, cy - 8, 6, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.fillStyle = 'rgba(220,235,245,0.75)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('z', cx - 76, cy - 34 + Math.sin(time / 900) * 3);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('z', cx - 88, cy - 52 + Math.sin(time / 900 + 1) * 3);
}

function drawDoor(ctx, state, time) {
  const x = 978; const y = 92; const w = 214; const h = 508;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 84);
  ctx.quadraticCurveTo(x + w / 2, y - 40, x + w, y + 84);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  if (state.escaped) {
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#f2d492');
    dawn.addColorStop(0.55, '#e8b877');
    dawn.addColorStop(1, '#b7c9c4');
    ctx.fillStyle = dawn;
    ctx.fill();
    ctx.clip();
    ctx.beginPath(); ctx.arc(x + w / 2, y + 190, 52, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3cf'; ctx.fill();
    ctx.fillStyle = 'rgba(90,110,110,0.55)';
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + 70, y + 360); ctx.lineTo(x + 140, y + h);
    ctx.closePath(); ctx.fill();
    // Light spilling across the floor.
    ctx.restore();
    ctx.fillStyle = 'rgba(242,212,146,0.20)';
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - 190, 620); ctx.lineTo(x - 260, 620);
    ctx.closePath(); ctx.fill();
    ctx.save();
  } else {
    const wood = ctx.createLinearGradient(x, y, x + w, y);
    wood.addColorStop(0, '#4a3620');
    wood.addColorStop(0.5, '#5d472a');
    wood.addColorStop(1, '#42301c');
    ctx.fillStyle = wood;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 3;
    for (let i = 1; i < 5; i += 1) {
      ctx.beginPath(); ctx.moveTo(x + (w / 5) * i, y); ctx.lineTo(x + (w / 5) * i, y + h); ctx.stroke();
    }
    for (const bandY of [y + 150, y + 470]) {
      ctx.fillStyle = '#2e3840';
      ctx.fillRect(x, bandY, w, 22);
      ctx.fillStyle = '#c9a45c';
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath(); ctx.arc(x + 22 + i * 36, bandY + 11, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Porthole showing the same crescent as the window.
    ctx.beginPath(); ctx.arc(x + w / 2, y + 108, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#0e2a42'; ctx.fill();
    drawMoonPhase(ctx, 'crescent', x + w / 2, y + 108, 22, '#f6e3ae', '#0e2a42');
    ctx.beginPath(); ctx.arc(x + w / 2, y + 108, 38, 0, Math.PI * 2);
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 6; ctx.stroke();
  }
  ctx.restore();
  // Frame.
  ctx.strokeStyle = '#6d5230';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 84);
  ctx.quadraticCurveTo(x + w / 2, y - 40, x + w, y + 84);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  if (!state.escaped) {
    // Tide dial: four moon phases around a brass ring, pointer on the chosen one.
    const cx = x + w / 2; const cy = y + 262;
    ctx.beginPath(); ctx.arc(cx, cy, 58, 0, Math.PI * 2);
    ctx.fillStyle = '#1d2c35'; ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4; ctx.stroke();
    const phases = ['new', 'crescent', 'half', 'full'];
    phases.forEach((phase, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 2;
      const px = cx + Math.cos(a) * 38;
      const py = cy + Math.sin(a) * 38;
      drawMoonPhase(ctx, phase, px, py, 14, '#f6e3ae', '#24343e');
      if (i === state.tideIndex) {
        ctx.beginPath(); ctx.arc(px, py, 19, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffd977'; ctx.lineWidth = 3; ctx.stroke();
      }
    });
    ctx.fillStyle = '#e8d5a8';
    ctx.font = '600 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TIDE DIAL', cx, cy + 82);
    // Crank socket, with the crank drawn in once fitted.
    const sx = cx; const sy = y + 402;
    ctx.beginPath(); ctx.arc(sx, sy, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#151f26'; ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4; ctx.stroke();
    if (state.crankAttached) {
      const a = -0.7 + Math.sin(time / 1600) * 0.05;
      ctx.strokeStyle = '#c9a45c';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a) * 52, sy + Math.sin(a) * 52);
      ctx.lineTo(sx + Math.cos(a) * 52, sy + Math.sin(a) * 52 + 30);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(sx + Math.cos(a) * 52, sy + Math.sin(a) * 52 + 34, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#7a3b2e'; ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(232,213,168,0.75)';
      ctx.font = '12px Georgia, serif';
      ctx.fillText('crank socket', sx, sy + 44);
    }
    ctx.textAlign = 'left';
  }
}

function drawHoverLabel(ctx, state) {
  if (!state.hover || state.panel || state.escaped) return;
  const h = HOTSPOTS.find((spot) => spot.id === state.hover);
  if (!h) return;
  ctx.strokeStyle = 'rgba(255,217,119,0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 5]);
  roundRect(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '600 15px system-ui, sans-serif';
  const labelW = ctx.measureText(h.label).width + 22;
  const lx = Math.min(Math.max(10, h.x + h.w / 2 - labelW / 2), 1280 - labelW - 10);
  const ly = Math.max(62, h.y - 40);
  ctx.fillStyle = 'rgba(10,18,24,0.92)';
  roundRect(ctx, lx, ly, labelW, 30, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.8)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, lx, ly, labelW, 30, 8); ctx.stroke();
  ctx.fillStyle = '#f6e3ae';
  ctx.textAlign = 'center';
  ctx.fillText(h.label, lx + labelW / 2, ly + 20);
  ctx.textAlign = 'left';
}

export function drawRoom(ctx, state, time = 0) {
  drawWallsAndFloor(ctx, state);
  drawWindow(ctx, state, time);
  drawStarChart(ctx, state);
  drawBookshelf(ctx);
  drawSafe(ctx, state);
  drawRugAndCat(ctx, time);
  drawDesk(ctx, state, time);
  drawTelescope(ctx);
  drawDoor(ctx, state, time);
  drawHoverLabel(ctx, state);
}
