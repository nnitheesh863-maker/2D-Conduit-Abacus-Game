import { GAME_CONFIG } from '../config/gameConfig.js';

export class EffectsRenderer {
  render(ctx, scene, time) {
    if (scene.is3D && scene.board && !scene.reducedMotion) {
      this._drawReactorLightning(ctx, scene.board, time);
    }
    this._drawConduitEnergyPackets(ctx, scene, time);
    this._drawParticles(ctx, scene.particles);
    this._drawRings(ctx, scene.rings);
    if (scene.tutorialGuide) {
      this._drawGuideArrow(ctx, scene.tutorialGuide, scene.conduits, time, scene.reducedMotion);
    }
  }

  _drawReactorLightning(ctx, board, time) {
    ctx.save();
    ctx.shadowColor = GAME_CONFIG.COLORS.CYAN;
    ctx.shadowBlur = 18;
    const midY = board.y + board.height * 0.5;
    for (const side of [-1, 1]) {
      const startX = side === -1 ? board.x - 90 : board.x + board.width + 90;
      const endX = side === -1 ? board.x + 8 : board.x + board.width - 8;
      ctx.beginPath();
      const segs = 7;
      for (let i = 0; i <= segs; i++) {
        const px = startX + ((endX - startX) * i) / segs;
        const py = midY + (i === 0 || i === segs ? 0 : Math.sin(time * 26 + i * 2.7 + side) * 18);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(234, 248, 255, 0.9)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawConduitEnergyPackets(ctx, scene, time) {
    const { conduits, bridges, reducedMotion } = scene;
    if (!conduits || reducedMotion) return;

    ctx.save();
    for (const conduit of conduits) {
      const span = conduit.maxX - conduit.minX;
      if (span <= 0) continue;
      for (let k = 0; k < 2; k++) {
        const progress = ((time * 0.42 + conduit.index * 0.27 + k * 0.5) % 1 + 1) % 1;
        const px = conduit.minX + span * progress;
        ctx.fillStyle = k === 0 ? GAME_CONFIG.COLORS.CYAN : GAME_CONFIG.COLORS.VIOLET;
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 12;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.arc(px, conduit.y, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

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
        ctx.shadowBlur = 14;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.arc(x, py, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawGuideArrow(ctx, guide, conduits, time, reducedMotion) {
    const { bead, targetCol, label } = guide;
    const conduit = conduits?.[bead?.conduitIndex];
    if (!bead || !conduit) return;

    const targetX = conduit.slotXPositions[targetCol];
    if (targetX === undefined) return;

    const dir = targetX >= bead.x ? 1 : -1;
    const y = conduit.y;
    const startX = bead.x + dir * (bead.radius + 10);
    const endX = targetX - dir * 18;
    const arcY = y - bead.radius - 28;
    const bob = reducedMotion ? 0 : Math.sin(time * 4.5) * 4;

    ctx.save();

    // Pulsing target socket double-halo
    const sonar = reducedMotion ? 0.5 : (time * 1.35) % 1;
    ctx.beginPath();
    ctx.arc(targetX, y, 16 + sonar * 24, 0, Math.PI * 2);
    ctx.strokeStyle = GAME_CONFIG.COLORS.BRIDGE;
    ctx.globalAlpha = (1 - sonar) * 0.9;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    const sonar2 = reducedMotion ? 0.25 : (time * 1.35 + 0.5) % 1;
    ctx.beginPath();
    ctx.arc(targetX, y, 14 + sonar2 * 20, 0, Math.PI * 2);
    ctx.strokeStyle = GAME_CONFIG.COLORS.CYAN;
    ctx.globalAlpha = (1 - sonar2) * 0.7;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(targetX, y, 14, 0, Math.PI * 2);
    ctx.strokeStyle = GAME_CONFIG.COLORS.CYAN;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Pulsing highlight around the source bead
    ctx.beginPath();
    ctx.arc(bead.x, y, bead.radius + 9 + (reducedMotion ? 0 : Math.sin(time * 5) * 2), 0, Math.PI * 2);
    ctx.strokeStyle = GAME_CONFIG.COLORS.AMBER;
    ctx.shadowColor = GAME_CONFIG.COLORS.AMBER;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Glowing curved energy guide arrow above the conduit
    const ctrlX = (startX + endX) * 0.5;
    const shaftStartX = bead.x;
    const shaftEndX = targetX;
    const shaftY = arcY + bob;

    const arrowGrad = ctx.createLinearGradient(shaftStartX, shaftY, shaftEndX, shaftY);
    arrowGrad.addColorStop(0, GAME_CONFIG.COLORS.AMBER);
    arrowGrad.addColorStop(0.5, GAME_CONFIG.COLORS.CYAN);
    arrowGrad.addColorStop(1, GAME_CONFIG.COLORS.BRIDGE);

    ctx.shadowColor = GAME_CONFIG.COLORS.CYAN;
    ctx.shadowBlur = 16;
    ctx.strokeStyle = arrowGrad;
    ctx.lineWidth = 3.5;
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = reducedMotion ? 0 : -time * 42;

    ctx.beginPath();
    ctx.moveTo(shaftStartX, y - bead.radius - 6);
    ctx.quadraticCurveTo(ctrlX, shaftY - 22, shaftEndX, y - 22);
    ctx.stroke();
    ctx.setLineDash([]);

    // Crisp glowing arrowhead pointing right into target slot
    const tipX = shaftEndX;
    const tipY = y - 18;
    ctx.fillStyle = GAME_CONFIG.COLORS.BRIDGE;
    ctx.shadowColor = GAME_CONFIG.COLORS.BRIDGE;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX - 8, tipY - 12);
    ctx.lineTo(tipX + 8, tipY - 12);
    ctx.closePath();
    ctx.fill();

    // Floating directional pill callout
    ctx.shadowBlur = 0;
    ctx.font = '700 11px "JetBrains Mono", monospace';
    const textW = ctx.measureText(label).width + 22;
    const pillX = ctrlX - textW * 0.5;
    const pillY = shaftY - 40;

    ctx.fillStyle = 'rgba(8, 13, 27, 0.92)';
    ctx.strokeStyle = GAME_CONFIG.COLORS.CYAN;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(pillX, pillY, textW, 24, 12);
    } else {
      ctx.rect(pillX, pillY, textW, 24);
    }
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = GAME_CONFIG.COLORS.TEXT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, ctrlX, pillY + 12.5);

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

  _drawRings(ctx, rings) {
    if (!rings) return;
    ctx.save();
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      if (!r.active) continue;
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = r.color;
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.4 * alpha + 0.6;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
