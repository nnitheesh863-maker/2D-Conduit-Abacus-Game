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
      hue: idx % 3 === 0 ? GAME_CONFIG.COLORS.VIOLET : idx % 2 === 0 ? GAME_CONFIG.COLORS.CYAN : GAME_CONFIG.COLORS.PLASMA_BLUE,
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
    // Base deep midnight navy & plasma aura gradient
    const bgGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      Math.min(width, height) * 0.06,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.9
    );
    bgGrad.addColorStop(0, reactorLit > 0.5 ? '#1B3B73' : '#14264F');
    bgGrad.addColorStop(0.55, '#0B142B');
    bgGrad.addColorStop(1, GAME_CONFIG.COLORS.NAVY);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Layer 0: Substation backdrop SVG graphic
    const backdropImg = this.assetLoader?.get('substationBackdrop');
    if (backdropImg) {
      ctx.save();
      ctx.globalAlpha = 0.72 + reactorLit * 0.22;
      const scale = Math.max(width / 1920, height / 1080);
      const dw = 1920 * scale;
      const dh = 1080 * scale;
      ctx.drawImage(
        backdropImg,
        (width - dw) * 0.5 + pointerOffset.x * -3,
        (height - dh) * 0.5 + pointerOffset.y * -3,
        dw,
        dh
      );
      ctx.restore();
    }

    // Layer 1: Distant parallax industrial machinery SVG
    const reactorImg = this.assetLoader?.get('reactorSilhouette');
    const px1 = pointerOffset.x * -12;
    const py1 = pointerOffset.y * -9;
    if (reactorImg) {
      ctx.save();
      ctx.globalAlpha = 0.52 + reactorLit * 0.32;
      const scale = Math.max(width / 1200, height / 700) * 0.94;
      const drawW = 1200 * scale;
      const drawH = 700 * scale;
      ctx.drawImage(reactorImg, (width - drawW) * 0.5 + px1, (height - drawH) * 0.5 + py1, drawW, drawH);
      ctx.restore();
    }

    // Volumetric center reactor glow
    ctx.save();
    const halo = ctx.createRadialGradient(width * 0.5, height * 0.5, 20, width * 0.5, height * 0.5, Math.min(width, height) * 0.45);
    const haloColor = reactorLit > 0.85 ? 'rgba(102, 242, 163, 0.16)' : 'rgba(0, 229, 255, 0.12)';
    halo.addColorStop(0, haloColor);
    halo.addColorStop(0.55, 'rgba(168, 85, 247, 0.06)');
    halo.addColorStop(1, 'rgba(8, 13, 27, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    // Layer 2: Subtle substation grid & circuit traces
    const px2 = pointerOffset.x * -4;
    const py2 = pointerOffset.y * -4;
    ctx.save();
    ctx.translate(px2, py2);
    ctx.strokeStyle = 'rgba(52, 120, 255, 0.1)';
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
    const pulse = 0.18 + 0.1 * Math.sin(time * 2.1);
    ctx.strokeStyle = themeAccent;
    ctx.globalAlpha = pulse + reactorLit * 0.25;
    ctx.lineWidth = 1.6;
    const margin = Math.min(width, height) * 0.055;
    ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);

    const beaconPulse = 0.55 + 0.45 * Math.sin(time * 3.0);
    for (const [bx, by] of [
      [margin, margin],
      [width - margin, margin],
      [margin, height - margin],
      [width - margin, height - margin],
    ]) {
      ctx.fillStyle = reactorLit > 0.8 ? GAME_CONFIG.COLORS.BRIDGE : themeAccent;
      ctx.globalAlpha = beaconPulse;
      ctx.beginPath();
      ctx.arc(bx, by, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Layer 3: Floating atmospheric plasma dust motes + rising substation energy filaments
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const busX = width * (0.14 + i * 0.24) + px1 * 0.5;
      const flowY = ((time * (0.18 + i * 0.04) + i * 0.25) % 1) * height;
      const busGrad = ctx.createLinearGradient(busX, flowY - 80, busX, flowY + 80);
      busGrad.addColorStop(0, 'rgba(0, 229, 255, 0)');
      busGrad.addColorStop(0.5, i % 2 === 0 ? 'rgba(0, 229, 255, 0.28)' : 'rgba(168, 85, 247, 0.26)');
      busGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.strokeStyle = busGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(busX, Math.max(0, flowY - 80));
      ctx.lineTo(busX, Math.min(height, flowY + 80));
      ctx.stroke();
    }

    for (const mote of this.motes) {
      ctx.fillStyle = mote.hue;
      ctx.globalAlpha = mote.alpha;
      ctx.beginPath();
      ctx.arc(mote.x * width, mote.y * height, mote.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
