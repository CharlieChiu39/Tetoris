export const COLS = 10;
export const ROWS = 20;

export const SHAPES = {
  I: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
  O: [[1,1],[1,1]],
  T: [[0,1,0],[1,1,1],[0,0,0]],
  S: [[0,1,1],[1,1,0],[0,0,0]],
  Z: [[1,1,0],[0,1,1],[0,0,0]],
  J: [[1,0,0],[1,1,1],[0,0,0]],
  L: [[0,0,1],[1,1,1],[0,0,0]],
};

export const TYPES = ['I','O','T','S','Z','J','L'];

// SRS wall-kicks. Why: rotation tries multiple offsets when blocked, allows tight rotations and T-spins.
const KICKS_JLTSZ = {
  '0>1': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
  '1>0': [[0,0],[1,0],[1,-1],[0,2],[1,2]],
  '1>2': [[0,0],[1,0],[1,-1],[0,2],[1,2]],
  '2>1': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
  '2>3': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
  '3>2': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
  '3>0': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
  '0>3': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
};
const KICKS_I = {
  '0>1': [[0,0],[-2,0],[1,0],[-2,-1],[1,2]],
  '1>0': [[0,0],[2,0],[-1,0],[2,1],[-1,-2]],
  '1>2': [[0,0],[-1,0],[2,0],[-1,2],[2,-1]],
  '2>1': [[0,0],[1,0],[-2,0],[1,-2],[-2,1]],
  '2>3': [[0,0],[2,0],[-1,0],[2,1],[-1,-2]],
  '3>2': [[0,0],[-2,0],[1,0],[-2,-1],[1,2]],
  '3>0': [[0,0],[1,0],[-2,0],[1,-2],[-2,1]],
  '0>3': [[0,0],[-1,0],[2,0],[-1,2],[2,-1]],
};

export function getKicks(type, from, to) {
  if (type === 'O') return [[0,0]];
  return (type === 'I' ? KICKS_I : KICKS_JLTSZ)[`${from}>${to}`] || [[0,0]];
}

export function rotateMatrix(m, dir) {
  const n = m.length;
  const out = Array.from({length: n}, () => Array(n).fill(0));
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (dir > 0) out[x][n-1-y] = m[y][x];
      else out[n-1-x][y] = m[y][x];
    }
  }
  return out;
}

export function createPiece(type) {
  return {
    type,
    shape: SHAPES[type].map(r => r.slice()),
    rot: 0,
    x: type === 'O' ? 4 : 3,
    y: type === 'I' ? -1 : 0,
  };
}

// 7-bag randomizer prevents long droughts of any piece type.
export class Bag {
  constructor() { this.queue = []; this._refill(); }
  _refill() {
    const next = TYPES.slice();
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    this.queue.push(...next);
  }
  next() {
    if (this.queue.length < 7) this._refill();
    return this.queue.shift();
  }
  peek(n) {
    while (this.queue.length < n) this._refill();
    return this.queue.slice(0, n);
  }
}
