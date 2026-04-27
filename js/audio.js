let ctx = null;
let muted = false;

function getCtx() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function beep(freq, dur, type = 'square', vol = 0.08) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + dur);
}

export const sfx = {
  move: () => beep(220, 0.04, 'square', 0.05),
  rotate: () => beep(380, 0.06, 'square', 0.06),
  drop: () => beep(120, 0.12, 'sawtooth', 0.10),
  lock: () => beep(180, 0.06, 'triangle', 0.08),
  hold: () => beep(300, 0.05, 'square', 0.05),
  clear: (n) => {
    const base = 440 + n * 80;
    for (let i = 0; i <= n; i++) {
      setTimeout(() => beep(base + i * 120, 0.10, 'sine', 0.10), i * 80);
    }
  },
  levelUp: () => {
    [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => beep(f, 0.12, 'sine', 0.10), i * 60));
  },
  gameOver: () => {
    [400, 350, 300, 250, 200].forEach((f, i) =>
      setTimeout(() => beep(f, 0.18, 'sawtooth', 0.10), i * 120));
  },
};

export function setMuted(v) {
  muted = v;
}

export function isMuted() {
  return muted;
}
