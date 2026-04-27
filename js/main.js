import { Game } from './game.js';
import { setupInput } from './input.js';
import { Effects } from './effects.js';
import { drawBoard, drawPreview, drawNextStack, getPieceColor } from './render.js';
import { COLS } from './piece.js';
import { isMuted, setMuted } from './audio.js';

const boardCanvas = document.getElementById('boardCanvas');
const fxCanvas = document.getElementById('fxCanvas');
const holdCanvas = document.getElementById('holdCanvas');
const nextCanvas = document.getElementById('nextCanvas');
const boardCtx = boardCanvas.getContext('2d');
const holdCtx = holdCanvas.getContext('2d');
const nextCtx = nextCanvas.getContext('2d');

const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const linesEl = document.getElementById('lines');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlaySubtitle = document.getElementById('overlaySubtitle');
const startBtn = document.getElementById('startBtn');
const themeToggle = document.getElementById('themeToggle');
const muteBtn = document.getElementById('muteBtn');

const CELL = boardCanvas.width / COLS;
const game = new Game();
const fx = new Effects(fxCanvas);
let hideRows = new Set();
let lastTime = performance.now();

function showOverlay(title, subtitle, btnText) {
  overlayTitle.textContent = title;
  overlaySubtitle.textContent = subtitle;
  startBtn.textContent = btnText;
  overlay.classList.remove('hidden');
}

function hideOverlay() {
  overlay.classList.add('hidden');
}

function updateHUD() {
  scoreEl.textContent = game.score;
  levelEl.textContent = game.level;
  linesEl.textContent = game.lines;
}

function triggerClearEffects(clear) {
  hideRows = new Set(clear.rows);
  fx.addLineFlash(clear.rows, CELL);
  const color = getPieceColor(clear.type);

  for (const r of clear.rows) {
    for (let x = 0; x < COLS; x++) {
      fx.addBurst(x * CELL + CELL / 2, r * CELL + CELL / 2, color, 5);
    }
  }

  setTimeout(() => {
    hideRows = new Set();
    game.finalizeClear();
    updateHUD();

    if (game.state === 'gameover') {
      showOverlay('GAME OVER', `Final score ${game.score}`, 'RESTART');
    }
  }, 280);
}

function handleClearResult(res) {
  if (!res) return;

  if (res.gameOver) {
    showOverlay('GAME OVER', `Final score ${game.score}`, 'RESTART');
    return;
  }

  if (res.rows && res.rows.length > 0) {
    triggerClearEffects(res);
  }

  updateHUD();
}

function restart() {
  game.reset();
  hideRows = new Set();
  fx.clear();
  updateHUD();
  hideOverlay();
  lastTime = performance.now();
}

function togglePause() {
  if (game.state === 'playing') {
    game.pause();
    showOverlay('PAUSED', 'Press P or continue to resume', 'CONTINUE');
  } else if (game.state === 'paused') {
    game.resume();
    hideOverlay();
    lastTime = performance.now();
  }
}

function toggleTheme() {
  const cur = document.documentElement.dataset.theme || 'dark';
  document.documentElement.dataset.theme = cur === 'dark' ? 'light' : 'dark';
}

function updateMuteButton() {
  muteBtn.textContent = isMuted() ? 'MUTED' : 'SFX';
  muteBtn.title = isMuted() ? 'Unmute (M)' : 'Mute (M)';
  muteBtn.setAttribute('aria-label', muteBtn.title);
}

function toggleMute() {
  setMuted(!isMuted());
  updateMuteButton();
}

setupInput({
  left: () => game.move(-1),
  right: () => game.move(1),
  softDrop: () => {
    if (game.softDrop()) updateHUD();
  },
  rotateCW: () => game.rotate(1),
  rotateCCW: () => game.rotate(-1),
  hardDrop: () => handleClearResult(game.hardDrop()),
  hold: () => game.doHold(),
  pause: togglePause,
  restart,
  theme: toggleTheme,
  mute: toggleMute,
});

startBtn.addEventListener('click', () => {
  if (game.state === 'paused') {
    togglePause();
  } else {
    restart();
  }
});
themeToggle.addEventListener('click', toggleTheme);
muteBtn.addEventListener('click', toggleMute);

function step(dt) {
  if (game.state === 'playing') {
    const res = game.tick(dt);
    handleClearResult(res);
  }
  fx.update(dt);
}

function render() {
  drawBoard(
    boardCtx,
    game.board,
    (game.state === 'playing' || game.state === 'paused') ? game.current : null,
    CELL,
    hideRows,
  );
  drawPreview(holdCtx, game.hold, game.holdLocked);
  drawNextStack(nextCtx, game.bag.peek(4));
  fx.draw();
}

function rafLoop(now) {
  let dt = now - lastTime;
  lastTime = now;
  if (dt > 250) dt = 250;

  step(dt);
  render();
  requestAnimationFrame(rafLoop);
}

updateHUD();
updateMuteButton();
showOverlay('TETORIS', 'Press start to play', 'START');
requestAnimationFrame(rafLoop);

window.__tetoris = { game, fx };
