export class Effects {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.flashes = [];
  }

  addLineFlash(rows, cellSize, duration = 280) {
    const start = performance.now();
    this.flashes.push({ rows, cellSize, start, duration });
  }

  addBurst(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.5;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 1.5,
        life: 1,
        decay: 0.018 + Math.random() * 0.022,
        size: 2 + Math.random() * 3,
        color,
      });
    }
  }

  update(dt) {
    const step = dt / 16;
    for (const p of this.particles) {
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.vy += 0.18 * step;
      p.life -= p.decay * step;
    }
    this.particles = this.particles.filter(p => p.life > 0);
    const now = performance.now();
    this.flashes = this.flashes.filter(f => now - f.start < f.duration);
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const now = performance.now();
    for (const f of this.flashes) {
      const t = (now - f.start) / f.duration;
      const alpha = Math.sin(t * Math.PI);
      ctx.fillStyle = `rgba(255,255,255,${alpha * 0.85})`;
      for (const r of f.rows) {
        ctx.fillRect(0, r * f.cellSize, this.canvas.width, f.cellSize);
      }
    }
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  clear() {
    this.particles.length = 0;
    this.flashes.length = 0;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
