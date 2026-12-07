import { GAME_CONFIG } from '../config/gameConfig.js';

export class LandingModels3D {
  constructor() {
    this.rafId = null;
    this.instances = [];
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.instances = [];
  }

  mount(slots) {
    this.stop();
    this.instances = slots.map(({ canvas, kind }) => {
      const size = 128;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const state = { canvas, ctx, kind, size, hoverBoost: 0 };
      canvas.addEventListener('pointerenter', () => {
        state.hoverBoost = 1;
      });
      canvas.addEventListener('pointerleave', () => {
        state.hoverBoost = 0;
      });
      return state;
    });

    const tick = (nowMs) => {
      const t = nowMs / 1000;
      for (const inst of this.instances) {
        this._renderModel(inst, t);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _project(vx, vy, vz, ax, ay, size, scaleUnit = 46) {
    const cy = Math.cos(ay);
    const sy = Math.sin(ay);
    const x1 = vx * cy - vz * sy;
    const z1 = vx * sy + vz * cy;

    const cx = Math.cos(ax);
    const sx = Math.sin(ax);
    const y2 = vy * cx - z1 * sx;
    const z2 = vy * sx + z1 * cx;

    const fov = 4.2;
    const scale = fov / (fov + z2 + 2.3);
    return {
      x: size * 0.5 + x1 * scaleUnit * scale,
      y: size * 0.5 + y2 * scaleUnit * scale,
      z: z2,
      scale,
    };
  }

  _renderModel(inst, baseTime) {
    const { ctx, size, kind, hoverBoost } = inst;
    const t = baseTime * (hoverBoost ? 1.55 : 1);
    ctx.clearRect(0, 0, size, size);

    if (kind === 'pylon') {
      this._drawPylonModel(ctx, size, t);
    } else if (kind === 'polarity') {
      this._drawPolarityModel(ctx, size, t);
    } else {
      this._drawGearModel(ctx, size, t);
    }
  }

  _drawPylonModel(ctx, size, t) {
    const halo = ctx.createRadialGradient(size * 0.5, size * 0.5, 4, size * 0.5, size * 0.5, 56);
    halo.addColorStop(0, 'rgba(0, 229, 255, 0.42)');
    halo.addColorStop(0.6, 'rgba(52, 120, 255, 0.16)');
    halo.addColorStop(1, 'rgba(8, 13, 27, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    const segs = 10;
    const drawRing = (yOff, rad, rot) => {
      const pts = [];
      for (let i = 0; i < segs; i++) {
        const a = (Math.PI * 2 * i) / segs;
        pts.push(this._project(Math.cos(a) * rad, yOff, Math.sin(a) * rad, 0.34, rot, size, 52));
      }
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.fillStyle = 'rgba(20, 38, 78, 0.85)';
      ctx.fill();
      ctx.strokeStyle = GAME_CONFIG.COLORS.CYAN;
      ctx.lineWidth = 2;
      ctx.stroke();
      return this._project(0, yOff, 0, 0.34, rot, size, 52);
    };

    const bot = drawRing(0.85, 0.92, -t * 0.8);
    const top = drawRing(-0.85, 0.86, t * 1.1);

    ctx.save();
    ctx.shadowColor = GAME_CONFIG.COLORS.CYAN;
    ctx.shadowBlur = 16;
    ctx.strokeStyle = '#D9FAFF';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(bot.x, bot.y);
    ctx.stroke();

    // Orbiting energy ring
    ctx.translate(size * 0.5, size * 0.5);
    ctx.rotate(t * 0.7);
    ctx.scale(1, 0.36);
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.strokeStyle = GAME_CONFIG.COLORS.PLASMA_BLUE;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  _drawPolarityModel(ctx, size, t) {
    const halo = ctx.createRadialGradient(size * 0.5, size * 0.5, 4, size * 0.5, size * 0.5, 56);
    halo.addColorStop(0, 'rgba(102, 242, 163, 0.38)');
    halo.addColorStop(0.6, 'rgba(168, 85, 247, 0.16)');
    halo.addColorStop(1, 'rgba(8, 13, 27, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    const verts = [
      [0, 1.0, 0],
      [0, -1.0, 0],
      [0.95, 0, 0],
      [-0.95, 0, 0],
      [0, 0, 0.95],
      [0, 0, -0.95],
    ];
    const edges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2],
    ];
    const proj = verts.map(([vx, vy, vz]) =>
      this._project(vx, vy, vz, 0.45 + Math.sin(t) * 0.2, t * 1.15, size, 52)
    );

    ctx.save();
    ctx.shadowColor = GAME_CONFIG.COLORS.BRIDGE;
    ctx.shadowBlur = 12;
    for (const [a, b] of edges) {
      ctx.strokeStyle = GAME_CONFIG.COLORS.BRIDGE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(proj[a].x, proj[a].y);
      ctx.lineTo(proj[b].x, proj[b].y);
      ctx.stroke();
    }

    // Orbiting + and - spheres
    for (const [ang, col, txt] of [
      [0, GAME_CONFIG.COLORS.POSITIVE, '+'],
      [Math.PI, GAME_CONFIG.COLORS.NEGATIVE, '-'],
    ]) {
      const p = this._project(Math.cos(t * 1.9 + ang) * 0.85, Math.sin(t * 1.4 + ang) * 0.25, Math.sin(t * 1.9 + ang) * 0.85, 0.3, 0, size, 52);
      const r = 10 * p.scale;
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#EAF2FF';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#080D1B';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, p.x, p.y + 0.5);
    }
    ctx.restore();
  }

  _drawGearModel(ctx, size, t) {
    const halo = ctx.createRadialGradient(size * 0.5, size * 0.5, 4, size * 0.5, size * 0.5, 56);
    halo.addColorStop(0, 'rgba(255, 181, 71, 0.38)');
    halo.addColorStop(0.6, 'rgba(240, 68, 200, 0.18)');
    halo.addColorStop(1, 'rgba(8, 13, 27, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    const teeth = 12;
    const gearVerts = [];
    for (let i = 0; i < teeth * 2; i++) {
      const a = (Math.PI * i) / teeth;
      const r = i % 2 === 0 ? 0.96 : 0.76;
      gearVerts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }

    const front = gearVerts.map(([gx, gy]) =>
      this._project(gx, gy, 0.18, 0.38, t * 0.85, size, 52)
    );
    const back = gearVerts.map(([gx, gy]) =>
      this._project(gx, gy, -0.18, 0.38, t * 0.85, size, 52)
    );

    ctx.save();
    // Extruded 3D depth rim
    ctx.beginPath();
    back.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = '#2B1638';
    ctx.fill();
    ctx.strokeStyle = GAME_CONFIG.COLORS.MAGENTA;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Front bevel face
    ctx.shadowColor = GAME_CONFIG.COLORS.AMBER;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    front.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    const gGrad = ctx.createLinearGradient(20, 20, size - 20, size - 20);
    gGrad.addColorStop(0, '#FFE1A6');
    gGrad.addColorStop(0.5, '#FFB547');
    gGrad.addColorStop(1, '#D9489B');
    ctx.fillStyle = gGrad;
    ctx.fill();
    ctx.strokeStyle = '#EAF2FF';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const hub = this._project(0, 0, 0.2, 0.38, t * 0.85, size, 52);
    ctx.beginPath();
    ctx.arc(hub.x, hub.y, 12 * hub.scale, 0, Math.PI * 2);
    ctx.fillStyle = '#080D1B';
    ctx.fill();
    ctx.strokeStyle = GAME_CONFIG.COLORS.CYAN;
    ctx.stroke();
    ctx.restore();
  }
}
