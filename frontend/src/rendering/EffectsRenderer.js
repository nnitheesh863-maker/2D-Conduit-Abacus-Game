import { GAME_CONFIG } from '../config/gameConfig.js';

export class EffectsRenderer {
  render(ctx, scene, time) {
    this._drawConduitEnergyPackets(ctx, scene, time);
    this._drawParticles(ctx, scene.particles);
  }

  _drawConduitEnergyPackets(ctx, scene, time) {
    const { conduits, bridges, reducedMotion } = scene;
    if (!conduits || reducedMotion) return;

    ctx.save();
    // Subtle plasma pulses traveling horizontally through conduits
    for (const conduit of conduits) {
      const span = conduit.maxX - conduit.minX;
      if (span <= 0) continue;
      const progress = ((time * 0.45 + conduit.index * 0.27) % 1 + 1) % 1;
      const px = conduit.minX + span * progress;
      ctx.fillStyle = GAME_CONFIG.COLORS.CYAN;
      ctx.shadowColor = GAME_CONFIG.COLORS.CYAN;
      ctx.shadowBlur = 10;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(px, conduit.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Energy packets ascending/descending stabilized bridges
    if (bridges) {
      for (const bridge of bridges) {
        if (!bridge.isStable) continue;
        const cA = conduits[bridge.conduitA];
        const cB = conduits[bridge.conduitB];
        if (!cA || !cB) continue;
        const x = cA.slotXPositions[bridge.colIndex];
        const t = ((time * 1.4 + bridge.colIndex * 0.2) % 1 + 1) % 1;
        const py = cA.y + (cB.y - cA.y) * t;
        ctx.fillStyle = '#E6FFF1';
        ctx.shadowColor = GAME_CONFIG.COLORS.BRIDGE;
        ctx.shadowBlur = 12;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(x, py, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawParticles(ctx, particles) {
    if (!particles) return;
    ctx.save();
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + alpha * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
