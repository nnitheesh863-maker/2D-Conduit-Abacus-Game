import { GAME_CONFIG } from '../config/gameConfig.js';
import { createEl } from '../utils/helpers.js';

export class LoadingScreen {
  constructor() {
    this.rafId = null;
    this.timerId = null;
  }

  _create3DPlasmaPylon(canvas, { gearMode = false } = {}) {
    const ctx = canvas.getContext('2d');
    const size = 280;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Build 3D emitter ring + pedestal ring + central geodesic energy core
    const ringSegs = 12;
    const ringVerts = [];
    for (let i = 0; i < ringSegs; i++) {
      const ang = (Math.PI * 2 * i) / ringSegs;
      ringVerts.push([Math.cos(ang), Math.sin(ang)]);
    }

    const coreVerts = [
      [0, 0.56, 0],
      [0, -0.56, 0],
      [0.52, 0, 0],
      [-0.52, 0, 0],
      [0, 0, 0.52],
      [0, 0, -0.52],
    ];
    const coreEdges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2],
    ];

    const project = (vx, vy, vz, ax, ay) => {
      const cy = Math.cos(ay);
      const sy = Math.sin(ay);
      const x1 = vx * cy - vz * sy;
      const z1 = vx * sy + vz * cy;

      const cx = Math.cos(ax);
      const sx = Math.sin(ax);
      const y2 = vy * cx - z1 * sx;
      const z2 = vy * sx + z1 * cx;

      const fov = 4.6;
      const scale = fov / (fov + z2 + 2.4);
      return {
        x: size * 0.5 + x1 * 116 * scale,
        y: size * 0.5 + y2 * 116 * scale,
        z: z2,
        scale,
      };
    };

    const drawRingAssembly = (yOffset, radius, tiltX, rotY, isTop) => {
      const outer = ringVerts.map(([rx, rz]) =>
        project(rx * radius, yOffset, rz * radius, tiltX, rotY)
      );
      const inner = ringVerts.map(([rx, rz]) =>
        project(rx * radius * 0.72, yOffset + (isTop ? 0.08 : -0.08), rz * radius * 0.72, tiltX, rotY)
      );

      // Draw segmented titanium/gunmetal armor blocks depth-sorted
      const blocks = [];
      for (let i = 0; i < ringSegs; i++) {
        const next = (i + 1) % ringSegs;
        const depth = (outer[i].z + outer[next].z + inner[i].z + inner[next].z) * 0.25;
        blocks.push({ i, next, depth });
      }
      blocks.sort((a, b) => b.depth - a.depth);

      for (const b of blocks) {
        ctx.beginPath();
        ctx.moveTo(outer[b.i].x, outer[b.i].y);
        ctx.lineTo(outer[b.next].x, outer[b.next].y);
        ctx.lineTo(inner[b.next].x, inner[b.next].y);
        ctx.lineTo(inner[b.i].x, inner[b.i].y);
        ctx.closePath();

        const isPanel = b.i % 2 === 0;
        ctx.fillStyle = isPanel ? '#CBD8EC' : '#1B2845';
        ctx.fill();
        ctx.strokeStyle = isPanel ? '#6B86B8' : '#00E5FF';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Glowing inner emitter lens
      const center = project(0, yOffset + (isTop ? 0.06 : -0.06), 0, tiltX, rotY);
      const glowR = radius * 68 * center.scale;
      const lensGrad = ctx.createRadialGradient(center.x, center.y, 2, center.x, center.y, glowR);
      lensGrad.addColorStop(0, 'rgba(234, 248, 255, 0.95)');
      lensGrad.addColorStop(0.45, 'rgba(0, 229, 255, 0.65)');
      lensGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = lensGrad;
      ctx.beginPath();
      ctx.ellipse(center.x, center.y, glowR, glowR * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      return center;
    };

    const drawFrame = (nowMs) => {
      const t = nowMs / 1000;
      ctx.clearRect(0, 0, size, size);

      const tiltX = 0.26 + Math.sin(t * 0.8) * 0.05;
      const rotY = t * 0.95;

      // Background volumetric cyan chamber halo
      const halo = ctx.createRadialGradient(size * 0.5, size * 0.5, 10, size * 0.5, size * 0.5, size * 0.46);
      halo.addColorStop(0, 'rgba(0, 229, 255, 0.32)');
      halo.addColorStop(0.55, 'rgba(52, 120, 255, 0.14)');
      halo.addColorStop(1, 'rgba(8, 13, 27, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, size, size);

      // Bottom pedestal & top emitter ring in 3D perspective
      const botCenter = drawRingAssembly(0.95, 0.98, tiltX, -rotY * 0.5, false);
      const topCenter = drawRingAssembly(-0.95, 0.92, tiltX, rotY * 0.6, true);

      if (gearMode) {
        ctx.save();
        ctx.translate(size * 0.5, size * 0.5);
        ctx.rotate(t * 0.65);
        ctx.scale(1, 0.36);
        ctx.beginPath();
        ctx.arc(0, 0, 108, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 181, 71, 0.65)';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.restore();
      }

      // Vertical electric-cyan plasma containment beam between top & bottom emitter rings
      ctx.save();
      const beamGrad = ctx.createLinearGradient(topCenter.x, topCenter.y, botCenter.x, botCenter.y);
      beamGrad.addColorStop(0, 'rgba(0, 229, 255, 0.85)');
      beamGrad.addColorStop(0.5, 'rgba(234, 248, 255, 0.95)');
      beamGrad.addColorStop(1, 'rgba(0, 229, 255, 0.85)');

      ctx.shadowColor = GAME_CONFIG.COLORS.CYAN;
      ctx.shadowBlur = 22;
      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 10 + Math.sin(t * 14) * 2;
      ctx.beginPath();
      ctx.moveTo(topCenter.x, topCenter.y);
      ctx.lineTo(botCenter.x, botCenter.y);
      ctx.stroke();

      // Secondary jagged lightning filament wrapping the beam
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const segs = 14;
      for (let i = 0; i <= segs; i++) {
        const ratio = i / segs;
        const py = topCenter.y + (botCenter.y - topCenter.y) * ratio;
        const jitter = i === 0 || i === segs ? 0 : Math.sin(t * 28 + i * 2.3) * 8;
        const px = topCenter.x + (botCenter.x - topCenter.x) * ratio + jitter;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Spinning 3D geodesic containment sphere suspended inside the plasma beam
      const projCore = coreVerts.map(([vx, vy, vz]) => project(vx, vy, vz, t * 1.1, t * 1.6));
      ctx.save();
      ctx.shadowColor = GAME_CONFIG.COLORS.CYAN;
      ctx.shadowBlur = 16;
      for (const [a, b] of coreEdges) {
        ctx.strokeStyle = 'rgba(216, 245, 255, 0.9)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(projCore[a].x, projCore[a].y);
        ctx.lineTo(projCore[b].x, projCore[b].y);
        ctx.stroke();
      }

      // Orbiting 3D polarity beads (+ and -)
      for (const [angOffset, color, sign] of [
        [0, GAME_CONFIG.COLORS.POSITIVE, '+'],
        [Math.PI, GAME_CONFIG.COLORS.NEGATIVE, '-'],
      ]) {
        const p = project(
          Math.cos(t * 2.2 + angOffset) * 0.72,
          Math.sin(t * 1.6 + angOffset) * 0.16,
          Math.sin(t * 2.2 + angOffset) * 0.72,
          tiltX,
          0
        );
        const r = 10.5 * p.scale;
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#EAF2FF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#080D1B';
        ctx.font = `700 ${Math.round(r * 1.2)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sign, p.x, p.y + 0.5);
      }

      // Orbiting luminous plasma sparks around the 3D pylon
      for (let s = 0; s < 6; s++) {
        const a = t * 2.1 + s * 1.047;
        const px = size * 0.5 + Math.cos(a) * (88 + Math.sin(t * 3 + s) * 8);
        const py = size * 0.5 + Math.sin(a * 1.3) * 58;
        ctx.fillStyle = s % 2 === 0 ? GAME_CONFIG.COLORS.CYAN : GAME_CONFIG.COLORS.MAGENTA;
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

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
      attrs: { 'aria-label': '3D Plasma Containment Pylon Loading Animation' },
    });

    const logoWrap = createEl('div', { className: 'intro-logo-wrap' });
    logoWrap.appendChild(
      createEl('div', { className: 'intro-code', text: 'HI-TECH SUBSTATION // G1203' })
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
      text: 'IGNITING 3D PLASMA PYLON · 0%',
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
    this._create3DPlasmaPylon(canvas3d);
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
      attrs: { 'aria-label': 'Loading Sector Pylon Core' },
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
      text: 'CHARGING CONTAINMENT FIELD...',
    });
    track.appendChild(fill);
    loaderWrap.append(track, label);

    stage.append(canvas3d, logoWrap, loaderWrap);
    container.appendChild(stage);
    this._create3DPlasmaPylon(canvas3d, { gearMode: Boolean(levelMeta?.is3D) });

    requestAnimationFrame(() => {
      fill.style.width = '100%';
    });

    this.timerId = setTimeout(() => {
      this.stop();
      container.classList.add('is-hidden');
      onReady?.();
    }, 780);
  }

  updateLoadProgress(ratio, loadedCount, totalCount) {
    if (!this.loaderRefs) return;
    const pct = Math.min(100, Math.round(ratio * 100));
    this.loaderRefs.fill.style.width = `${pct}%`;

    let phase = 'IGNITING 3D PLASMA PYLON';
    if (pct >= 35 && pct < 75) phase = 'RENDERING 3D LAB ENVIRONMENT';
    else if (pct >= 75 && pct < 100) phase = 'CALIBRATING POLARITY RINGS';
    else if (pct >= 100) phase = 'SUBSTATION G1203 ONLINE';

    this.loaderRefs.label.textContent = `${phase} (${loadedCount}/${totalCount}) · ${pct}%`;
  }
}
