// Small WebAudio sounds, synthesised so the game ships no audio files:
// dial ticks, keypad beeps, lock chimes, a crank creak and the dawn chord.

let context = null;

function audio() {
  if (!context) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, seconds, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

export function playClick() {
  tone(620, 0.06, 'triangle', 0.05);
}

export function playDialTick() {
  tone(980, 0.045, 'square', 0.025);
  tone(1470, 0.04, 'square', 0.018, null, 0.03);
}

export function playKeyBeep(digit) {
  tone(520 + Number(digit) * 45, 0.09, 'sine', 0.06);
}

export function playBuzz() {
  tone(140, 0.28, 'sawtooth', 0.05, 110);
}

export function playUnlock() {
  tone(660, 0.16, 'triangle', 0.08);
  tone(990, 0.22, 'triangle', 0.08, null, 0.1);
  tone(1320, 0.3, 'sine', 0.06, null, 0.2);
}

export function playPickup() {
  tone(880, 0.12, 'sine', 0.06, 1174);
}

export function playCrank() {
  tone(180, 0.5, 'sawtooth', 0.035, 90);
  tone(240, 0.4, 'triangle', 0.04, 160, 0.12);
}

export function playEscapeChord() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, 0.9, 'triangle', 0.07, null, i * 0.14));
}

export function playCatPurr() {
  for (let i = 0; i < 5; i += 1) tone(72, 0.12, 'sine', 0.09, 58, i * 0.13);
}
