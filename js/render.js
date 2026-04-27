import { COLS, ROWS, SHAPES } from './piece.js';
import { ghostY } from './board.js';

export function getPieceColor(type) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--p-${type}`).trim() || '#888';
}
export function getGhostColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--ghost').trim();
}
export function getGridColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--grid').trim();
}
export function getBorderColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--border').trim();
}

function drawCell(ctx, x, y, size, color, flat = false) {
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
  if (!flat) {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(x + 1, y + 1, size - 2, Math.max(2, size * 0.18));
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x + 1, y + size - 1 - Math.max(2, size * 0.14),
                 size - 2, Math.max(2, size * 0.14));
  }
}

export function drawBoard(ctx, board, current, cellSize, hideRows = new Set()) {
  const w = COLS * cellSize, h = ROWS * cellSize;
  ctx.fillStyle = getGridColor();
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = getBorderColor();
  ctx.lineWidth = 1;
  for (let x = 1; x < COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * cellSize + 0.5, 0);
    ctx.lineTo(x * cellSize + 0.5, h);
    ctx.stroke();
  }
  for (let y = 1; y < ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * cellSize + 0.5);
    ctx.lineTo(w, y * cellSize + 0.5);
    ctx.stroke();
  }

  for (let y = 0; y < ROWS; y++) {
    if (hideRows.has(y)) continue;
    for (let x = 0; x < COLS; x++) {
      const t = board[y][x];
      if (t) drawCell(ctx, x * cellSize, y * cellSize, cellSize, getPieceColor(t));
    }
  }

  if (current) {
    const gy = ghostY(board, current);
    drawShape(ctx, current.shape, current.x, gy, cellSize, getGhostColor(), true);
    drawShape(ctx, current.shape, current.x, current.y, cellSize, getPieceColor(current.type));
  }
}

function drawShape(ctx, shape, ox, oy, cellSize, color, flat = false) {
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (!shape[y][x]) continue;
      const py = oy + y;
      if (py < 0) continue;
      drawCell(ctx, (ox + x) * cellSize, py * cellSize, cellSize, color, flat);
    }
  }
}

export function drawPreview(ctx, type, dim = false) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  if (!type) return;
  const shape = SHAPES[type];
  const color = dim ? getGhostColor() : getPieceColor(type);
  const n = shape.length;
  const cell = Math.min(w, h) / (n + 1);
  const ox = (w - cell * n) / 2;
  const oy = (h - cell * n) / 2;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!shape[y][x]) continue;
      drawCell(ctx, ox + x * cell, oy + y * cell, cell, color, dim);
    }
  }
}

export function drawNextStack(ctx, types) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  const slot = h / Math.max(1, types.length);
  for (let i = 0; i < types.length; i++) {
    const type = types[i];
    const shape = SHAPES[type];
    const n = shape.length;
    const cell = Math.min(w, slot) / (n + 1);
    const ox = (w - cell * n) / 2;
    const oy = i * slot + (slot - cell * n) / 2;
    const color = getPieceColor(type);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (!shape[y][x]) continue;
        drawCell(ctx, ox + x * cell, oy + y * cell, cell, color);
      }
    }
  }
}
