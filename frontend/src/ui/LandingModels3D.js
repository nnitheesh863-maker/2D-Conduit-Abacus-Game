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
    const t = baseTime * (hoverBoost ? 1.65 : 1);
    ctx.clearRect(0, 0, size, size);

    if (kind === 'pylon') {
      this._drawVortexPortalModel(ctx, size, t);
    } else if (kind === 'polarity') {
      this._drawPolarityModel(ctx, size, t);
    } else {
      this._drawGearModel(ctx, size, t);
    }
  }

  _drawVortexPortalModel(ctx, size, t) {
    // Blazing violet-magenta-cyan 3D vortex reactor ring + electric beam
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(size * 0.5, size * 0.5, 4, size * 0.5, size * 0.5, 60);
    halo.addColorStop(0, 'rgba(255, 224, 175, 0.92)');
    halo.addColorStop(0.28, 'rgba(240, 68, 200, 0.72)');
    halo.addColorStop(0.58, 'rgba(168, 85, 247, 0.42)');
    halo.addColorStop(1, 'rgba(8, 13, 27, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    // 3D tilted concentric portal rings
    for (let r = 0; r < 2; r++) {
      const segs = 14;
      const pts = [];
      const rad = r === 0 ? 0.94 : 0.68;
      const rot = t * (r === 0 ? 0.85 : -1.25);
      for (let i = 0; i < segs; i++) {
        const a = (Math.PI * 2 * i) / segs + rot;
        pts.push(this._project(Math.cos(a) * rad, Math.sin(a) * rad, 0, 0.36, -0.45, size, 58));
      }
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.strokeStyle = r === 0 ? GAME_CONFIG.COLORS.VIOLET : GAME_CONFIG.COLORS.MAGENTA;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 16;
      ctx.lineWidth = r === 0 ? 3.2 : 2.2;
      ctx.stroke();
    }

    // Radial crackling plasma tendrils
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6 + t * 0.9;
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.5);
      const midX = size * 0.5 + Math.cos(ang + 0.25) * 24;
      const midY = size * 0.5 + Math.sin(ang + 0.25) * 24;
      const endX = size * 0.5 + Math.cos(ang) * 48;
      const endY = size * 0.5 + Math.sin(ang) * 48;
      ctx.lineTo(midX, midY);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = i % 2 === 0 ? '#FFB5F6' : GAME_CONFIG.COLORS.CYAN;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Piercing cyan-white diagonal lightning bolt
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size * 0.5);
    ctx.lineTo(size * 0.34, size * 0.44 + Math.sin(t * 24) * 4);
    ctx.lineTo(size * 0.18, size * 0.36 - Math.cos(t * 20) * 4);
    ctx.lineTo(6, size * 0.28);
    ctx.strokeStyle = '#DFF8FF';
    ctx.shadowColor = GAME_CONFIG.COLORS.CYAN;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();
  }

  _drawPolarityModel(ctx, size, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(size * 0.5, size * 0.5, 4, size * 0.5, size * 0.5, 58);
    halo.addColorStop(0, 'rgba(102, 242, 163, 0.55)');
    halo.addColorStop(0.55, 'rgba(0, 229, 255, 0.28)');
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

    ctx.shadowColor = GAME_CONFIG.COLORS.BRIDGE;
    ctx.shadowBlur = 18;
    for (const [a, b] of edges) {
      ctx.strokeStyle = GAME_CONFIG.COLORS.BRIDGE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(proj[a].x, proj[a].y);
      ctx.lineTo(proj[b].x, proj[b].y);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = 'source-over';
    for (const [ang, col, txt] of [
      [0, GAME_CONFIG.COLORS.POSITIVE, '+'],
      [Math.PI, GAME_CONFIG.COLORS.NEGATIVE, '-'],
    ]) {
      const p = this._project(
        Math.cos(t * 1.9 + ang) * 0.85,
        Math.sin(t * 1.4 + ang) * 0.25,
        Math.sin(t * 1.9 + ang) * 0.85,
        0.3,
        0,
        size,
        52
      );
      const r = 10.5 * p.scale;
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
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
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(size * 0.5, size * 0.5, 4, size * 0.5, size * 0.5, 58);
    halo.addColorStop(0, 'rgba(255, 181, 71, 0.52)');
    halo.addColorStop(0.55, 'rgba(240, 68, 200, 0.3)');
    halo.addColorStop(1, 'rgba(8, 13, 27, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);
    ctx.globalCompositeOperation = 'source-over';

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

    ctx.beginPath();
    back.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = '#2B1638';
    ctx.fill();
    ctx.strokeStyle = GAME_CONFIG.COLORS.MAGENTA;
    ctx.shadowColor = GAME_CONFIG.COLORS.MAGENTA;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.shadowColor = GAME_CONFIG.COLORS.AMBER;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    front.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    const gGrad = ctx.createLinearGradient(20, 20, size - 20, size - 20);
    gGrad.addColorStop(0, '#FFF1C7');
    gGrad.addColorStop(0.45, '#FFB547');
    gGrad.addColorStop(1, '#F044C8');
    ctx.fillStyle = gGrad;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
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
