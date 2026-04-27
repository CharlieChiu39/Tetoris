import { COLS, ROWS } from './piece.js';

export function createBoard() {
  return Array.from({length: ROWS}, () => Array(COLS).fill(null));
}

export function collides(board, piece, ox = 0, oy = 0, shape = piece.shape) {
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (!shape[y][x]) continue;
      const nx = piece.x + x + ox;
      const ny = piece.y + y + oy;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

export function lockPiece(board, piece) {
  for (let y = 0; y < piece.shape.length; y++) {
    for (let x = 0; x < piece.shape[y].length; x++) {
      if (!piece.shape[y][x]) continue;
      const ny = piece.y + y;
      const nx = piece.x + x;
      if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) {
        board[ny][nx] = piece.type;
      }
    }
  }
}

export function findFullLines(board) {
  const lines = [];
  for (let y = 0; y < ROWS; y++) {
    if (board[y].every(c => c !== null)) lines.push(y);
  }
  return lines;
}

export function clearLines(board, lines) {
  for (const y of lines) {
    board.splice(y, 1);
    board.unshift(Array(COLS).fill(null));
  }
}

export function ghostY(board, piece) {
  let dy = 0;
  while (!collides(board, piece, 0, dy + 1)) dy++;
  return piece.y + dy;
}
