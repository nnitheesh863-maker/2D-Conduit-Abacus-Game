import { GAME_CONFIG } from '../config/gameConfig.js';

export class BackgroundRenderer {
  constructor(assetLoader) {
    this.assetLoader = assetLoader;
    this.motes = Array.from({ length: 42 }, (_, idx) => ({
      x: (idx * 73) % 1000 / 1000,
      y: (idx * 137) % 1000 / 1000,
      speed: 0.008 + (idx % 5) * 0.004,
      size: 1 + (idx % 3) * 0.75,
      alpha: 0.16 + (idx % 4) * 0.08,
    }));
  }

  update(dt, reducedMotion = false) {
    if (reducedMotion) return;
    for (const mote of this.motes) {
      mote.y -= mote.speed * dt;
      if (mote.y < -0.02) mote.y = 1.02;
    }
  }

  render(ctx, width, height, time, { pointerOffset = { x: 0, y: 0 }, reactorLit = 0, themeAccent = GAME_CONFIG.COLORS.CYAN } = {}) {
    // Base deep navy substation gradient
    const bgGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      Math.min(width, height) * 0.08,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.85
    );
    bgGrad.addColorStop(0, reactorLit > 0.5 ? '#152A4E' : '#101B36');
    bgGrad.addColorStop(0.65, '#091022');
    bgGrad.addColorStop(1, GAME_CONFIG.COLORS.NAVY);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Layer 1: Distant parallax industrial machinery SVG
    const reactorImg = this.assetLoader?.get('reactorSilhouette');
    const px1 = pointerOffset.x * -10;
    const py1 = pointerOffset.y * -8;
    if (reactorImg) {
      ctx.save();
      ctx.globalAlpha = 0.42 + reactorLit * 0.25;
      const scale = Math.max(width / 1200, height / 700) * 0.92;
      const drawW = 1200 * scale;
      const drawH = 700 * scale;
      ctx.drawImage(reactorImg, (width - drawW) * 0.5 + px1, (height - drawH) * 0.5 + py1, drawW, drawH);
      ctx.restore();
    }

    // Layer 2: Subtle substation grid & circuit traces
    const px2 = pointerOffset.x * -4;
    const py2 = pointerOffset.y * -4;
    ctx.save();
    ctx.translate(px2, py2);
    ctx.strokeStyle = 'rgba(52, 120, 255, 0.08)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let x = (width % step) * 0.5; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = (height % step) * 0.5; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Animated substation perimeter relay lines
    const pulse = 0.14 + 0.08 * Math.sin(time * 2.1);
    ctx.strokeStyle = themeAccent;
    ctx.globalAlpha = pulse + reactorLit * 0.2;
    ctx.lineWidth = 1.6;
    const margin = Math.min(width, height) * 0.06;
    ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);

    // Corner relay beacons
    const beaconPulse = 0.45 + 0.45 * Math.sin(time * 3.0);
    for (const [bx, by] of [
      [margin, margin],
      [width - margin, margin],
      [margin, height - margin],
      [width - margin, height - margin],
    ]) {
      ctx.fillStyle = reactorLit > 0.8 ? GAME_CONFIG.COLORS.BRIDGE : themeAccent;
      ctx.globalAlpha = beaconPulse;
      ctx.beginPath();
      ctx.arc(bx, by, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Layer 3: Floating atmospheric plasma dust motes
    ctx.save();
    for (const mote of this.motes) {
      ctx.fillStyle = themeAccent;
      ctx.globalAlpha = mote.alpha;
      ctx.beginPath();
      ctx.arc(mote.x * width, mote.y * height, mote.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
