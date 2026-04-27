import { Bag, createPiece, rotateMatrix, getKicks } from './piece.js';
import { createBoard, collides, lockPiece, findFullLines, clearLines, ghostY } from './board.js';
import { sfx } from './audio.js';

const LINE_SCORES = [0, 100, 300, 500, 800];
// Gravity is milliseconds per row; higher levels shorten the interval.
const GRAVITY = [500, 430, 370, 310, 260, 220, 180, 140, 100, 80, 70, 60, 60, 50, 50, 40, 40, 30, 30, 20, 15];
const LOCK_DELAY = 500;

export class Game {
  constructor() {
    this.board = createBoard();
    this.bag = new Bag();
    this.current = null;
    this.hold = null;
    this.holdLocked = false;
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.dropTimer = 0;
    this.lockTimer = 0;
    this.state = 'menu';
    this.pendingClear = null;
  }

  reset() {
    this.board = createBoard();
    this.bag = new Bag();
    this.current = null;
    this.hold = null;
    this.holdLocked = false;
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.dropTimer = 0;
    this.lockTimer = 0;
    this.state = 'playing';
    this.pendingClear = null;
    this._spawn();
  }

  _spawn() {
    const type = this.bag.next();
    const p = createPiece(type);
    this.current = p;
    this.holdLocked = false;
    this.lockTimer = 0;
    this.dropTimer = 0;

    if (collides(this.board, p)) {
      this.state = 'gameover';
      sfx.gameOver();
      return false;
    }

    return true;
  }

  getDropInterval() {
    return GRAVITY[Math.min(this.level - 1, GRAVITY.length - 1)];
  }

  move(dx) {
    if (this.state !== 'playing' || !this.current) return false;

    if (!collides(this.board, this.current, dx, 0)) {
      this.current.x += dx;
      this.lockTimer = 0;
      sfx.move();
      return true;
    }

    return false;
  }

  rotate(dir) {
    if (this.state !== 'playing' || !this.current) return false;
    if (this.current.type === 'O') return false;

    const p = this.current;
    const from = p.rot;
    const to = (from + (dir > 0 ? 1 : 3)) % 4;
    const newShape = rotateMatrix(p.shape, dir);
    const kicks = getKicks(p.type, from, to);

    for (const [kx, ky] of kicks) {
      if (!collides(this.board, p, kx, -ky, newShape)) {
        p.shape = newShape;
        p.x += kx;
        p.y += -ky;
        p.rot = to;
        this.lockTimer = 0;
        sfx.rotate();
        return true;
      }
    }

    return false;
  }

  softDrop() {
    if (this.state !== 'playing' || !this.current) return 0;

    if (!collides(this.board, this.current, 0, 1)) {
      this.current.y++;
      this.score += 1;
      this.dropTimer = 0;
      return 1;
    }

    return 0;
  }

  hardDrop() {
    if (this.state !== 'playing' || !this.current) return null;

    const gy = ghostY(this.board, this.current);
    const dist = gy - this.current.y;
    this.current.y = gy;
    this.score += dist * 2;
    sfx.drop();
    return this._lockAndClear();
  }

  doHold() {
    if (this.state !== 'playing' || !this.current || this.holdLocked) return false;

    sfx.hold();
    const oldType = this.current.type;

    if (this.hold) {
      const newType = this.hold;
      this.hold = oldType;
      this.current = createPiece(newType);
    } else {
      this.hold = oldType;
      this.current = createPiece(this.bag.next());
    }

    this.holdLocked = true;
    this.lockTimer = 0;
    this.dropTimer = 0;

    if (collides(this.board, this.current)) {
      this.state = 'gameover';
      sfx.gameOver();
    }

    return true;
  }

  _lockAndClear() {
    const piece = this.current;
    lockPiece(this.board, piece);
    sfx.lock();

    const rows = findFullLines(this.board);
    if (rows.length > 0) {
      const points = LINE_SCORES[rows.length] * this.level;
      this.pendingClear = { rows, points, type: piece.type };
      this.state = 'clearing';
      sfx.clear(rows.length);
      return this.pendingClear;
    }

    if (!this._spawn()) return { rows: [], points: 0, gameOver: true };
    return { rows: [], points: 0, type: piece.type };
  }

  finalizeClear() {
    if (!this.pendingClear) return;

    const { rows, points } = this.pendingClear;
    clearLines(this.board, rows);
    this.score += points;
    this.lines += rows.length;

    const newLevel = Math.floor(this.lines / 10) + 1;
    if (newLevel > this.level) sfx.levelUp();
    this.level = newLevel;

    this.pendingClear = null;
    if (!this._spawn()) {
      this.state = 'gameover';
    } else {
      this.state = 'playing';
    }
  }

  tick(dt) {
    if (this.state !== 'playing' || !this.current) return null;

    const interval = this.getDropInterval();
    this.dropTimer += dt;

    while (this.dropTimer >= interval) {
      this.dropTimer -= interval;

      if (!collides(this.board, this.current, 0, 1)) {
        this.current.y++;
        this.lockTimer = 0;
      } else {
        this.lockTimer += interval;
        if (this.lockTimer >= LOCK_DELAY) {
          return this._lockAndClear();
        }
        break;
      }
    }

    return null;
  }

  pause() {
    if (this.state === 'playing') this.state = 'paused';
  }

  resume() {
    if (this.state === 'paused') this.state = 'playing';
  }
}
