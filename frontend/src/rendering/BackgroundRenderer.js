import { GAME_CONFIG } from '../config/gameConfig.js';

export class BackgroundRenderer {
  constructor(assetLoader) {
    this.assetLoader = assetLoader;
    this.motes = Array.from({ length: 56 }, (_, idx) => ({
      x: (idx * 73) % 1000 / 1000,
      y: (idx * 137) % 1000 / 1000,
      speed: 0.008 + (idx % 5) * 0.004,
      size: 1 + (idx % 3) * 0.8,
      alpha: 0.18 + (idx % 4) * 0.09,
      hue:
        idx % 3 === 0
          ? GAME_CONFIG.COLORS.CYAN
          : idx % 2 === 0
            ? GAME_CONFIG.COLORS.PLASMA_BLUE
            : GAME_CONFIG.COLORS.VIOLET,
    }));
  }

  update(dt, reducedMotion = false) {
    if (reducedMotion) return;
    for (const mote of this.motes) {
      mote.y -= mote.speed * dt;
      if (mote.y < -0.02) mote.y = 1.02;
    }
  }

  render(
    ctx,
    width,
    height,
    time,
    {
      pointerOffset = { x: 0, y: 0 },
      reactorLit = 0,
      themeAccent = GAME_CONFIG.COLORS.CYAN,
      environmentTheme = 'lab',
    } = {}
  ) {
    // Base deep midnight navy & slate backdrop
    const bgGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      Math.min(width, height) * 0.08,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.9
    );
    bgGrad.addColorStop(0, reactorLit > 0.5 ? '#1B3D6E' : '#14294D');
    bgGrad.addColorStop(0.55, '#0C162F');
    bgGrad.addColorStop(1, GAME_CONFIG.COLORS.NAVY);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Layer 0: 3D-rendered environment backdrop (Vortex for Menu/Sector 5, Lab for Sectors 1-3, Gear for Sectors 4 & 6)
    const backdropKey =
      environmentTheme === 'vortex'
        ? 'vortex3dBackdrop'
        : environmentTheme === 'gear'
          ? 'gear3dBackdrop'
          : 'lab3dBackdrop';
    const labImg = this.assetLoader?.get(backdropKey) || this.assetLoader?.get('lab3dBackdrop');
    if (labImg) {
      ctx.save();
      ctx.globalAlpha = 0.76 + reactorLit * 0.16;
      const scale = Math.max(width / labImg.width, height / labImg.height) * 1.04;
      const dw = labImg.width * scale;
      const dh = labImg.height * scale;
      ctx.drawImage(
        labImg,
        (width - dw) * 0.5 + pointerOffset.x * -14,
        (height - dh) * 0.5 + pointerOffset.y * -10,
        dw,
        dh
      );
      // Soft radial vignette that keeps the 3D lab colors luminous while preserving readability
      const vig = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.22,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      vig.addColorStop(0, 'rgba(8, 13, 27, 0.24)');
      vig.addColorStop(1, 'rgba(8, 13, 27, 0.68)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else {
      // Fallback SVG backdrop + architectural 3D perspective lab ribs
      const backdropImg = this.assetLoader?.get('substationBackdrop');
      if (backdropImg) {
        ctx.save();
        ctx.globalAlpha = 0.72 + reactorLit * 0.22;
        const scale = Math.max(width / 1920, height / 1080);
        const dw = 1920 * scale;
        const dh = 1080 * scale;
        ctx.drawImage(
          backdropImg,
          (width - dw) * 0.5 + pointerOffset.x * -4,
          (height - dh) * 0.5 + pointerOffset.y * -4,
          dw,
          dh
        );
        ctx.restore();
      }
      this._draw3DPerspectiveLab(ctx, width, height, time, pointerOffset, reactorLit);
    }

    // Live animated vertical plasma beam overlays matching the 3 containment pylons
    if (environmentTheme === 'vortex') {
      this._drawLiveVortexGlow(ctx, width, height, time, pointerOffset);
    } else {
      this._drawLivePylonBeams(ctx, width, height, time, pointerOffset, reactorLit);
    }

    if (environmentTheme === 'gear') {
      this._drawMechanicalGears(ctx, width, height, time, pointerOffset);
      this._drawSteamAndBeacons(ctx, width, height, time);
    }
    this._drawVolumetricLightShafts(ctx, width, height, time);

    // Subtle substation telemetry perimeter & beacons
    ctx.save();
    const pulse = 0.16 + 0.1 * Math.sin(time * 2.1);
    ctx.strokeStyle = themeAccent;
    ctx.globalAlpha = pulse + reactorLit * 0.22;
    ctx.lineWidth = 1.5;
    const margin = Math.min(width, height) * 0.055;
    ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);

    // Animated perimeter circuit telemetry pulse dot
    const perim = (width - margin * 2) * 2 + (height - margin * 2) * 2;
    const dist = ((time * 220) % perim + perim) % perim;
    const bw = width - margin * 2;
    const bh = height - margin * 2;
    let px = margin;
    let py = margin;
    if (dist < bw) {
      px = margin + dist;
    } else if (dist < bw + bh) {
      px = margin + bw;
      py = margin + (dist - bw);
    } else if (dist < bw * 2 + bh) {
      px = margin + bw - (dist - bw - bh);
      py = margin + bh;
    } else {
      py = margin + bh - (dist - bw * 2 - bh);
    }
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = GAME_CONFIG.COLORS.CYAN;
    ctx.shadowColor = GAME_CONFIG.COLORS.CYAN;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Floating atmospheric plasma motes
    for (const mote of this.motes) {
      ctx.fillStyle = mote.hue;
      ctx.globalAlpha = mote.alpha;
      ctx.beginPath();
      ctx.arc(mote.x * width, mote.y * height, mote.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _draw3DPerspectiveLab(ctx, width, height, time, pointerOffset, reactorLit) {
    const vx = width * 0.5 + pointerOffset.x * -12;
    const vy = height * 0.48 + pointerOffset.y * -8;

    ctx.save();
    ctx.strokeStyle = 'rgba(186, 210, 245, 0.16)';
    ctx.lineWidth = 1.4;
    for (const [cx, cy] of [
      [0, 0],
      [width, 0],
      [0, height],
      [width, height],
      [width * 0.35, 0],
      [width * 0.65, 0],
      [width * 0.38, height],
      [width * 0.62, height],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(vx, vy);
      ctx.stroke();
    }

    // Glowing floor trench plasma conduits
    const glow = 0.25 + 0.15 * Math.sin(time * 2.5) + reactorLit * 0.2;
    ctx.strokeStyle = `rgba(0, 229, 255, ${glow})`;
    ctx.lineWidth = 2.4;
    for (const fx of [width * 0.44, width * 0.5, width * 0.56]) {
      ctx.beginPath();
      ctx.moveTo(fx, height);
      ctx.lineTo(vx, vy + height * 0.12);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawLivePylonBeams(ctx, width, height, time, pointerOffset, reactorLit) {
    const px = pointerOffset.x * -8;
    const py = pointerOffset.y * -6;
    const pylonX = [width * 0.28 + px, width * 0.5 + px, width * 0.72 + px];
    const topY = height * 0.22 + py;
    const botY = height * 0.78 + py;

    ctx.save();
    for (let i = 0; i < pylonX.length; i++) {
      const x = pylonX[i];
      const pulse = 0.18 + 0.08 * Math.sin(time * 4 + i * 1.4) + reactorLit * 0.15;
      const beam = ctx.createLinearGradient(x - 16, 0, x + 16, 0);
      beam.addColorStop(0, 'rgba(0, 229, 255, 0)');
      beam.addColorStop(0.5, `rgba(0, 229, 255, ${pulse})`);
      beam.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(x - 16, topY, 32, botY - topY);
    }
    ctx.restore();
  }

  _drawLiveVortexGlow(ctx, width, height, time, pointerOffset) {
    const cx = width * 0.54 + pointerOffset.x * -10;
    const cy = height * 0.49 + pointerOffset.y * -8;
    const baseR = Math.min(width, height) * 0.28;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Pulsing golden-magenta-violet core bloom
    const corePulse = 0.28 + 0.1 * Math.sin(time * 3.6);
    const core = ctx.createRadialGradient(cx, cy, 4, cx, cy, baseR * 1.45);
    core.addColorStop(0, `rgba(255, 224, 175, ${corePulse})`);
    core.addColorStop(0.32, `rgba(240, 68, 200, ${corePulse * 0.85})`);
    core.addColorStop(0.65, `rgba(168, 85, 247, ${corePulse * 0.55})`);
    core.addColorStop(1, 'rgba(8, 13, 27, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Rotating glowing 3D perspective energy rings
    for (let r = 0; r < 2; r++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * (r === 0 ? 0.5 : -0.75));
      ctx.scale(0.92, 1);
      ctx.beginPath();
      ctx.arc(0, 0, baseR * (0.72 + r * 0.28), 0, Math.PI * 2);
      ctx.strokeStyle = r === 0 ? 'rgba(240, 68, 200, 0.38)' : 'rgba(0, 229, 255, 0.35)';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([28, 18]);
      ctx.stroke();
      ctx.restore();
    }

    // Piercing electric-cyan lightning beam discharging left
    ctx.beginPath();
    const segs = 9;
    for (let i = 0; i <= segs; i++) {
      const ratio = i / segs;
      const px = cx - cx * 1.02 * ratio;
      const py = cy + (i === 0 ? 0 : Math.sin(time * 28 + i * 2.1) * 14 + ratio * 42);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
    ctx.shadowColor = GAME_CONFIG.COLORS.CYAN;
    ctx.shadowBlur = 22;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Orbiting swirling plasma embers around the 3D vortex aperture
    for (let k = 0; k < 10; k++) {
      const ang = time * (0.9 + (k % 3) * 0.25) + k * 0.628;
      const dist = baseR * (0.55 + (k % 4) * 0.18);
      const ex = cx + Math.cos(ang) * dist;
      const ey = cy + Math.sin(ang) * dist;
      ctx.fillStyle = k % 2 === 0 ? '#FFB5F6' : GAME_CONFIG.COLORS.CYAN;
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawVolumetricLightShafts(ctx, width, height, time) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const sway = Math.sin(time * 0.4 + i * 2.1) * 28;
      const topX = width * (0.24 + i * 0.26) + sway;
      const botX = topX + (i - 1) * 140;
      const grad = ctx.createLinearGradient(topX, 0, botX, height);
      grad.addColorStop(0, i === 1 ? 'rgba(0, 229, 255, 0.08)' : 'rgba(168, 85, 247, 0.06)');
      grad.addColorStop(1, 'rgba(8, 13, 27, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(topX - 42, 0);
      ctx.lineTo(topX + 42, 0);
      ctx.lineTo(botX + 110, height);
      ctx.lineTo(botX - 110, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawMechanicalGears(ctx, width, height, time, pointerOffset) {
    const px = pointerOffset.x * -16;
    const py = pointerOffset.y * -10;
    const gears = [
      { x: width * 0.08 + px, y: height * 0.72 + py, r: 92, teeth: 16, speed: 0.22 },
      { x: width * 0.16 + px, y: height * 0.56 + py, r: 58, teeth: 12, speed: -0.35 },
      { x: width * 0.92 + px, y: height * 0.76 + py, r: 104, teeth: 18, speed: -0.18 },
      { x: width * 0.84 + px, y: height * 0.58 + py, r: 62, teeth: 12, speed: 0.3 },
    ];

    ctx.save();
    for (const g of gears) {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(time * g.speed);
      ctx.globalAlpha = 0.42;

      // Outer toothed rim
      ctx.beginPath();
      for (let i = 0; i < g.teeth; i++) {
        const a0 = (Math.PI * 2 * i) / g.teeth;
        const a1 = a0 + (Math.PI * 2) / (g.teeth * 4);
        const a2 = a0 + (Math.PI * 2) / (g.teeth * 2);
        const a3 = a0 + (Math.PI * 6) / (g.teeth * 4);
        const rIn = g.r * 0.85;
        const rOut = g.r;
        if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
        else ctx.lineTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
        ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
        ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
        ctx.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
      }
      ctx.closePath();

      const rimGrad = ctx.createRadialGradient(-g.r * 0.25, -g.r * 0.25, g.r * 0.2, 0, 0, g.r);
      rimGrad.addColorStop(0, '#5A6982');
      rimGrad.addColorStop(0.6, '#273142');
      rimGrad.addColorStop(1, '#121824');
      ctx.fillStyle = rimGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 181, 71, 0.32)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Inner hub & spokes
      ctx.beginPath();
      ctx.arc(0, 0, g.r * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = '#0D1422';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.28)';
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawSteamAndBeacons(ctx, width, height, time) {
    ctx.save();
    // Drifting cavern steam plumes along lower floor
    for (let i = 0; i < 6; i++) {
      const drift = ((time * (0.03 + i * 0.008) + i * 0.19) % 1.2) - 0.1;
      const cx = drift * width;
      const cy = height * (0.82 + (i % 2) * 0.08);
      const rad = 95 + (i % 3) * 35;
      const puff = ctx.createRadialGradient(cx, cy, 8, cx, cy, rad);
      puff.addColorStop(0, 'rgba(186, 214, 240, 0.14)');
      puff.addColorStop(0.55, 'rgba(120, 155, 195, 0.06)');
      puff.addColorStop(1, 'rgba(8, 13, 27, 0)');
      ctx.fillStyle = puff;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pulsing industrial red warning beacons
    const beaconAlpha = 0.35 + 0.55 * Math.abs(Math.sin(time * 2.8));
    for (const [bx, by] of [
      [width * 0.12, height * 0.24],
      [width * 0.88, height * 0.24],
      [width * 0.5, height * 0.14],
    ]) {
      const halo = ctx.createRadialGradient(bx, by, 1, bx, by, 26);
      halo.addColorStop(0, `rgba(255, 90, 90, ${beaconAlpha})`);
      halo.addColorStop(1, 'rgba(255, 90, 90, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(bx, by, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
