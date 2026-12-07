import { GAME_CONFIG } from '../config/gameConfig.js';
import { createEl } from '../utils/helpers.js';

export class LoadingScreen {
  constructor() {
    this.rafId = null;
    this.timerId = null;
  }

  _create3DOctagonCore(canvas) {
    const ctx = canvas.getContext('2d');
    const size = 260;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 3D Octahedron + Cube hybrid reactor cage vertices
    const phi = 1.618;
    const rawVerts = [
      [0, 1.25, 0],
      [0, -1.25, 0],
      [1.15, 0, 0],
      [-1.15, 0, 0],
      [0, 0, 1.15],
      [0, 0, -1.15],
      [0.75, 0.75, 0.75],
      [-0.75, 0.75, 0.75],
      [-0.75, -0.75, 0.75],
      [0.75, -0.75, 0.75],
      [0.75, 0.75, -0.75],
      [-0.75, 0.75, -0.75],
      [-0.75, -0.75, -0.75],
      [0.75, -0.75, -0.75],
    ];

    const edges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2],
      [6, 7], [7, 8], [8, 9], [9, 6],
      [10, 11], [11, 12], [12, 13], [13, 10],
      [6, 10], [7, 11], [8, 12], [9, 13],
    ];

    const nodes = [
      { idx: 2, color: GAME_CONFIG.COLORS.POSITIVE, label: '+' },
      { idx: 3, color: GAME_CONFIG.COLORS.NEGATIVE, label: '-' },
      { idx: 4, color: GAME_CONFIG.COLORS.BRIDGE, label: '' },
      { idx: 5, color: GAME_CONFIG.COLORS.VIOLET, label: '' },
      { idx: 0, color: GAME_CONFIG.COLORS.CYAN, label: '' },
      { idx: 1, color: GAME_CONFIG.COLORS.MAGENTA, label: '' },
    ];

    const project = (vx, vy, vz, ax, ay, az) => {
      // Rotate Y
      const cy = Math.cos(ay);
      const sy = Math.sin(ay);
      const x1 = vx * cy - vz * sy;
      const z1 = vx * sy + vz * cy;
      // Rotate X
      const cx = Math.cos(ax);
      const sx = Math.sin(ax);
      const y2 = vy * cx - z1 * sx;
      const z2 = vy * sx + z1 * cx;
      // Rotate Z
      const cz = Math.cos(az);
      const sz = Math.sin(az);
      const x3 = x1 * cz - y2 * sz;
      const y3 = x1 * sz + y2 * cz;

      const fov = 4.2;
      const scale = fov / (fov + z2 + 2.2);
      return {
        x: size * 0.5 + x3 * 98 * scale,
        y: size * 0.5 + y3 * 98 * scale,
        z: z2,
        scale,
      };
    };

    const drawFrame = (nowMs) => {
      const t = nowMs / 1000;
      ctx.clearRect(0, 0, size, size);

      // Ambient radial plasma core behind 3D cage
      const coreGrad = ctx.createRadialGradient(
        size * 0.5,
        size * 0.5,
        6,
        size * 0.5,
        size * 0.5,
        size * 0.44
      );
      coreGrad.addColorStop(0, 'rgba(0, 229, 255, 0.55)');
      coreGrad.addColorStop(0.35, 'rgba(168, 85, 247, 0.28)');
      coreGrad.addColorStop(0.7, 'rgba(240, 68, 200, 0.1)');
      coreGrad.addColorStop(1, 'rgba(8, 13, 27, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, size * 0.45, 0, Math.PI * 2);
      ctx.fill();

      // 3D Orbital Gyroscope Rings
      for (let r = 0; r < 2; r++) {
        ctx.save();
        ctx.translate(size * 0.5, size * 0.5);
        ctx.rotate(t * (r === 0 ? 0.6 : -0.45) + r * 0.8);
        ctx.scale(1, 0.38 + r * 0.14);
        ctx.beginPath();
        ctx.arc(0, 0, 88 - r * 14, 0, Math.PI * 2);
        ctx.strokeStyle = r === 0 ? 'rgba(0, 229, 255, 0.52)' : 'rgba(240, 68, 200, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      const ax = t * 0.72 + Math.sin(t * 0.8) * 0.2;
      const ay = t * 1.15;
      const az = t * 0.32 * (phi * 0.5);

      const projected = rawVerts.map(([vx, vy, vz]) => project(vx, vy, vz, ax, ay, az));

      // Depth-sorted edges
      const sortedEdges = edges
        .map(([a, b], idx) => ({
          a: projected[a],
          b: projected[b],
          depth: (projected[a].z + projected[b].z) * 0.5,
          isInner: idx >= 12,
        }))
        .sort((e1, e2) => e2.depth - e1.depth);

      for (const edge of sortedEdges) {
        const grad = ctx.createLinearGradient(edge.a.x, edge.a.y, edge.b.x, edge.b.y);
        if (edge.isInner) {
          grad.addColorStop(0, 'rgba(168, 85, 247, 0.78)');
          grad.addColorStop(1, 'rgba(240, 68, 200, 0.78)');
        } else {
          grad.addColorStop(0, 'rgba(0, 229, 255, 0.9)');
          grad.addColorStop(1, 'rgba(52, 120, 255, 0.75)');
        }
        ctx.strokeStyle = grad;
        ctx.lineWidth = edge.isInner ? 1.5 : 2.1;
        ctx.beginPath();
        ctx.moveTo(edge.a.x, edge.a.y);
        ctx.lineTo(edge.b.x, edge.b.y);
        ctx.stroke();
      }

      // Central glowing reactor heart
      const heartPulse = 14 + Math.sin(t * 5) * 2.5;
      const heartGrad = ctx.createRadialGradient(
        size * 0.5 - 3,
        size * 0.5 - 3,
        2,
        size * 0.5,
        size * 0.5,
        heartPulse
      );
      heartGrad.addColorStop(0, '#FFFFFF');
      heartGrad.addColorStop(0.45, '#00E5FF');
      heartGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = heartGrad;
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, heartPulse, 0, Math.PI * 2);
      ctx.fill();

      // Depth-sorted 3D polarity & relay nodes
      const sortedNodes = nodes
        .map((n) => ({ ...n, p: projected[n.idx] }))
        .sort((n1, n2) => n2.p.z - n1.p.z);

      for (const node of sortedNodes) {
        const radius = (node.label ? 11 : 7) * node.p.scale;
        ctx.save();
        ctx.shadowColor = node.color;
        ctx.shadowBlur = 14;
        const nGrad = ctx.createRadialGradient(
          node.p.x - radius * 0.3,
          node.p.y - radius * 0.3,
          1,
          node.p.x,
          node.p.y,
          radius
        );
        nGrad.addColorStop(0, '#FFFFFF');
        nGrad.addColorStop(0.5, node.color);
        nGrad.addColorStop(1, '#080D1B');
        ctx.fillStyle = nGrad;
        ctx.beginPath();
        ctx.arc(node.p.x, node.p.y, radius, 0, Math.PI * 2);
        ctx.fill();

        if (node.label) {
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#080D1B';
          ctx.font = `700 ${Math.round(radius * 1.15)}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(node.label, node.p.x, node.p.y + 0.5);
        }
        ctx.restore();
      }

      this.rafId = requestAnimationFrame(drawFrame);
    };

    this.rafId = requestAnimationFrame(drawFrame);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  playBootSequence(container, onDone) {
    this.stop();
    container.innerHTML = '';
    container.classList.remove('is-hidden');

    const stage = createEl('div', { className: 'intro-stage' });
    const canvas3d = createEl('canvas', {
      className: 'intro-3d-canvas',
      attrs: { 'aria-label': '3D Substation Reactor Core Loading Animation' },
    });

    const logoWrap = createEl('div', { className: 'intro-logo-wrap' });
    logoWrap.appendChild(
      createEl('div', { className: 'intro-code', text: 'SUBSTATION RELAY // G1203' })
    );
    logoWrap.appendChild(createEl('h1', { className: 'intro-title', text: 'CONDUIT ABACUS' }));
    logoWrap.appendChild(
      createEl('p', {
        className: 'intro-subtitle',
        text: 'RESTORE THE GRID. BALANCE THE ENERGY.',
      })
    );

    const loaderWrap = createEl('div', { className: 'intro-loader' });
    const track = createEl('div', { className: 'intro-loader-track' });
    const fill = createEl('div', { className: 'intro-loader-fill' });
    const label = createEl('div', {
      className: 'intro-loader-label',
      text: 'BOOTING 3D PLASMA CORE · 0%',
    });
    track.appendChild(fill);
    loaderWrap.append(track, label);
    this.loaderRefs = { fill, label };

    const skipBtn = createEl('button', {
      className: 'btn btn-ghost intro-skip-btn',
      text: 'Skip Intro [Enter]',
      attrs: { type: 'button' },
    });

    const finish = () => {
      this.stop();
      container.classList.add('is-hidden');
      onDone?.();
    };

    skipBtn.addEventListener('click', finish);
    stage.append(canvas3d, logoWrap, loaderWrap, skipBtn);
    container.appendChild(stage);
    this._create3DOctagonCore(canvas3d);
    skipBtn.focus();

    this.timerId = setTimeout(finish, 2900);
    return finish;
  }

  playSectorTransition(container, levelMeta, onReady) {
    this.stop();
    container.innerHTML = '';
    container.classList.remove('is-hidden');

    const stage = createEl('div', { className: 'intro-stage' });
    const canvas3d = createEl('canvas', {
      className: 'intro-3d-canvas',
      attrs: { 'aria-label': 'Loading Sector Core' },
    });

    const logoWrap = createEl('div', { className: 'intro-logo-wrap is-instant' });
    logoWrap.appendChild(
      createEl('div', {
        className: 'intro-code',
        text: `${levelMeta?.code || 'SECTOR'} · ${levelMeta?.difficulty || 'ACTIVE'}`,
      })
    );
    logoWrap.appendChild(
      createEl('h2', {
        className: 'intro-title is-sector',
        text: (levelMeta?.name || 'CONDUIT').toUpperCase(),
      })
    );

    const loaderWrap = createEl('div', { className: 'intro-loader' });
    const track = createEl('div', { className: 'intro-loader-track' });
    const fill = createEl('div', { className: 'intro-loader-fill is-fast' });
    const label = createEl('div', {
      className: 'intro-loader-label',
      text: 'CALIBRATING CONDUITS & POLARITIES...',
    });
    track.appendChild(fill);
    loaderWrap.append(track, label);

    stage.append(canvas3d, logoWrap, loaderWrap);
    container.appendChild(stage);
    this._create3DOctagonCore(canvas3d);

    requestAnimationFrame(() => {
      fill.style.width = '100%';
    });

    this.timerId = setTimeout(() => {
      this.stop();
      container.classList.add('is-hidden');
      onReady?.();
    }, 760);
  }

  updateLoadProgress(ratio, loadedCount, totalCount) {
    if (!this.loaderRefs) return;
    const pct = Math.min(100, Math.round(ratio * 100));
    this.loaderRefs.fill.style.width = `${pct}%`;

    let phase = 'BOOTING 3D PLASMA CORE';
    if (pct >= 35 && pct < 75) phase = 'CALIBRATING CONDUIT SHADERS';
    else if (pct >= 75 && pct < 100) phase = 'SYNCHRONIZING POLARITY BRIDGES';
    else if (pct >= 100) phase = 'SUBSTATION G1203 ONLINE';

    this.loaderRefs.label.textContent = `${phase} (${loadedCount}/${totalCount}) · ${pct}%`;
  }
}
