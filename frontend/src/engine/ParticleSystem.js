import { GAME_CONFIG } from '../config/gameConfig.js';

export class ParticleSystem {
  constructor(poolSize = GAME_CONFIG.PARTICLE_POOL_SIZE) {
    this.poolSize = poolSize;
    this.particles = Array.from({ length: poolSize }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2,
      color: GAME_CONFIG.COLORS.CYAN,
    }));
    this.cursor = 0;
    this.rings = Array.from({ length: 24 }, () => ({
      active: false,
      x: 0,
      y: 0,
      radius: 8,
      maxRadius: 60,
      life: 0,
      maxLife: 0.45,
      color: GAME_CONFIG.COLORS.CYAN,
    }));
    this.ringCursor = 0;
  }

  spawnRing(x, y, color = GAME_CONFIG.COLORS.CYAN, maxRadius = 64, life = 0.45) {
    const r = this.rings[this.ringCursor];
    this.ringCursor = (this.ringCursor + 1) % this.rings.length;
    r.active = true;
    r.x = x;
    r.y = y;
    r.radius = 10;
    r.maxRadius = maxRadius;
    r.life = life;
    r.maxLife = life;
    r.color = color;
  }

  spawn(x, y, vx, vy, color, life = 0.55, size = 2.6) {
    const p = this.particles[this.cursor];
    this.cursor = (this.cursor + 1) % this.poolSize;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.life = life;
    p.maxLife = life;
    p.size = size;
    p.color = color;
  }

  trail(x, y, color = GAME_CONFIG.COLORS.CYAN) {
    this.spawn(
      x + (Math.random() - 0.5) * 8,
      y + (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 24,
      (Math.random() - 0.5) * 24,
      color,
      0.28,
      2.1
    );
  }

  burst(x, y, color = GAME_CONFIG.COLORS.CYAN, count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 45 + Math.random() * 140;
      this.spawn(
        x,
        y,
        Math.cos(ang) * speed,
        Math.sin(ang) * speed,
        color,
        0.35 + Math.random() * 0.35,
        2 + Math.random() * 2.2
      );
    }
  }

  update(dt) {
    for (let i = 0; i < this.poolSize; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
    }
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (!r.active) continue;
      r.life -= dt;
      if (r.life <= 0) {
        r.active = false;
        continue;
      }
      const progress = 1 - r.life / r.maxLife;
      r.radius = 10 + (r.maxRadius - 10) * (1 - Math.pow(1 - progress, 3));
    }
  }

  clear() {
    for (let i = 0; i < this.poolSize; i++) {
      this.particles[i].active = false;
    }
    for (let i = 0; i < this.rings.length; i++) {
      this.rings[i].active = false;
    }
  }
}
