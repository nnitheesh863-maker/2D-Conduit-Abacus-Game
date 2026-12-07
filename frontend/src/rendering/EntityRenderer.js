import { GAME_CONFIG } from '../config/gameConfig.js';
import { POLARITY, SURGE_PHASE } from '../utils/constants.js';

export class EntityRenderer {
  constructor(assetLoader = null) {
    this.assetLoader = assetLoader;
  }

  drawBoardChassis(ctx, board, is3D = false) {
    if (!board) return;
    const { x, y, width, height } = board;

    ctx.save();
    if (is3D) {
      // 3D extruded metallic chassis depth base & floor shadow
      this._roundRect(ctx, x - 6, y + 14, width + 12, height + 10, 18);
      ctx.fillStyle = 'rgba(4, 7, 16, 0.78)';
      ctx.fill();

      this._roundRect(ctx, x, y + 8, width, height, 16);
      ctx.fillStyle = '#0B1326';
      ctx.fill();
      ctx.strokeStyle = 'rgba(52, 120, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Clean 3D Hi-Tech Titanium & Dark Gunmetal Chassis
    const frameGrad = ctx.createLinearGradient(x, y, x + width, y + height);
    frameGrad.addColorStop(0, 'rgba(22, 34, 64, 0.94)');
    frameGrad.addColorStop(0.5, 'rgba(11, 19, 40, 0.95)');
    frameGrad.addColorStop(1, 'rgba(24, 31, 62, 0.94)');

    this._roundRect(ctx, x, y, width, height, 16);
    ctx.fillStyle = frameGrad;
    ctx.fill();

    const borderGrad = ctx.createLinearGradient(x, y, x + width, y + height);
    borderGrad.addColorStop(0, 'rgba(218, 232, 255, 0.65)');
    borderGrad.addColorStop(0.5, 'rgba(0, 229, 255, 0.72)');
    borderGrad.addColorStop(1, 'rgba(168, 85, 247, 0.62)');
    ctx.lineWidth = 2;
    ctx.strokeStyle = borderGrad;
    ctx.stroke();

    // Overlay SVG relay corner brackets & circuit traces
    const relayFrame = this.assetLoader?.get('relayFrame');
    if (relayFrame) {
      ctx.globalAlpha = 0.85;
      ctx.drawImage(relayFrame, x - 4, y - 4, width + 8, height + 8);
    }

    // Inner metallic bevel
    this._roundRect(ctx, x + 6, y + 6, width - 12, height - 12, 12);
    ctx.strokeStyle = 'rgba(234, 242, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  drawRelayColumns(ctx, columns, board, time) {
    if (!columns || !board) return;

    for (const col of columns) {
      const complete = col.isSatisfied;
      const topY = board.y + 16;
      const botY = board.y + board.height - 16;
      const colW = Math.min(78, board.colSpacing * 0.72);

      ctx.save();
      // Vertical relay channel
      const chanGrad = ctx.createLinearGradient(col.x, topY, col.x, botY);
      if (complete) {
        chanGrad.addColorStop(0, 'rgba(102, 242, 163, 0.14)');
        chanGrad.addColorStop(0.5, 'rgba(0, 229, 255, 0.08)');
        chanGrad.addColorStop(1, 'rgba(102, 242, 163, 0.14)');
      } else {
        chanGrad.addColorStop(0, 'rgba(52, 120, 255, 0.08)');
        chanGrad.addColorStop(1, 'rgba(17, 28, 54, 0.18)');
      }

      this._roundRect(ctx, col.x - colW * 0.5, topY + 34, colW, botY - topY - 68, 10);
      ctx.fillStyle = chanGrad;
      ctx.fill();
      ctx.strokeStyle = complete ? 'rgba(102, 242, 163, 0.55)' : 'rgba(52, 120, 255, 0.22)';
      ctx.lineWidth = complete ? 1.5 : 1;
      ctx.stroke();

      // Target badge (top)
      this._drawColumnBadge(ctx, col.x, topY + 16, colW, 28, {
        label: `REQ ${col.targetSum}`,
        active: complete,
        accent: complete ? GAME_CONFIG.COLORS.BRIDGE : GAME_CONFIG.COLORS.CYAN,
      });

      // Current sum badge (bottom)
      const pulse = complete ? 0.85 + 0.15 * Math.sin(time * 4) : 1;
      ctx.globalAlpha = pulse;
      this._drawColumnBadge(ctx, col.x, botY - 16, colW, 28, {
        label: complete ? `✓ ${col.currentSum}` : `SUM ${col.currentSum}`,
        active: complete,
        accent: complete
          ? GAME_CONFIG.COLORS.BRIDGE
          : col.currentSum > col.targetSum
            ? GAME_CONFIG.COLORS.AMBER
            : GAME_CONFIG.COLORS.TEXT,
      });
      ctx.restore();
    }
  }

  _drawColumnBadge(ctx, cx, cy, width, height, { label, active, accent }) {
    this._roundRect(ctx, cx - width * 0.5, cy - height * 0.5, width, height, 7);
    ctx.fillStyle = active ? 'rgba(14, 42, 34, 0.92)' : 'rgba(10, 17, 34, 0.92)';
    ctx.fill();
    ctx.strokeStyle = active ? GAME_CONFIG.COLORS.BRIDGE : 'rgba(0, 229, 255, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy + 0.5);
  }

  drawConduits(ctx, conduits, time) {
    if (!conduits) return;

    for (const conduit of conduits) {
      ctx.save();
      const { minX, maxX, y, height = 14 } = conduit;
      const w = maxX - minX;

      // Metallic conduit housing with riveted industrial end-caps
      this._roundRect(ctx, minX - 22, y - height * 0.72, w + 44, height * 1.44, 9);
      ctx.fillStyle = '#091225';
      ctx.fill();
      ctx.strokeStyle = 'rgba(52, 120, 255, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      for (const capX of [minX - 22, maxX + 12]) {
        this._roundRect(ctx, capX, y - height * 0.85, 10, height * 1.7, 3);
        ctx.fillStyle = '#192C56';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Inner plasma core rail with multi-stop cyan/blue/violet luminance + glass sheen
      const railGrad = ctx.createLinearGradient(minX, y, maxX, y);
      const shift = (Math.sin(time * 2.2 + conduit.index) + 1) * 0.5;
      railGrad.addColorStop(0, 'rgba(52, 120, 255, 0.62)');
      railGrad.addColorStop(0.2 + shift * 0.55, 'rgba(0, 229, 255, 0.98)');
      railGrad.addColorStop(0.85, 'rgba(168, 85, 247, 0.78)');
      railGrad.addColorStop(1, 'rgba(52, 120, 255, 0.62)');

      this._roundRect(ctx, minX - 6, y - 3.5, w + 12, 7, 3.5);
      ctx.fillStyle = railGrad;
      ctx.fill();

      // White-hot inner filament along conduit axis
      ctx.strokeStyle = 'rgba(234, 248, 255, 0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(minX, y - 1);
      ctx.lineTo(maxX, y - 1);
      ctx.stroke();

      // Slot anchor sockets with metallic clamps & indicator diodes
      for (const sx of conduit.slotXPositions) {
        ctx.fillStyle = '#152447';
        ctx.fillRect(sx - 8, y - 10, 16, 20);
        ctx.strokeStyle = 'rgba(154, 176, 212, 0.25)';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx - 8, y - 10, 16, 20);

        ctx.fillStyle = 'rgba(8, 13, 27, 0.95)';
        ctx.beginPath();
        ctx.arc(sx, y, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawObstacles(ctx, obstacles, time) {
    if (!obstacles) return;

    for (const obs of obstacles) {
      ctx.save();
      if (obs.type === 'barrier') {
        // Static ceramic/energy insulator wall between slots
        const bw = obs.width || 16;
        const bh = obs.height || 44;
        this._roundRect(ctx, obs.x - bw * 0.5, obs.y - bh * 0.5, bw, bh, 5);
        ctx.fillStyle = '#241838';
        ctx.fill();
        ctx.strokeStyle = GAME_CONFIG.COLORS.AMBER;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Hazard diagonal band
        ctx.strokeStyle = 'rgba(255, 181, 71, 0.65)';
        ctx.beginPath();
        ctx.moveTo(obs.x - 4, obs.y - 10);
        ctx.lineTo(obs.x + 4, obs.y);
        ctx.lineTo(obs.x - 4, obs.y + 10);
        ctx.stroke();
      } else {
        // Moving arc damper drone with counter-rotating blades & plasma aura
        const r = obs.radius || 17;
        const pulse = 0.75 + 0.25 * Math.sin(time * 6);
        ctx.shadowColor = GAME_CONFIG.COLORS.MAGENTA;
        ctx.shadowBlur = 16 * pulse;

        ctx.beginPath();
        ctx.arc(obs.x, obs.y, r + 6, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(240, 68, 200, ${0.28 * pulse})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 3) * i + time * 1.8;
          const px = obs.x + Math.cos(ang) * r;
          const py = obs.y + Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = '#291136';
        ctx.fill();
        ctx.strokeStyle = GAME_CONFIG.COLORS.MAGENTA;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner counter-rotating cross blades
        ctx.strokeStyle = GAME_CONFIG.COLORS.AMBER;
        ctx.lineWidth = 1.8;
        for (let k = 0; k < 2; k++) {
          const a = time * -3.2 + (k * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(obs.x - Math.cos(a) * r * 0.65, obs.y - Math.sin(a) * r * 0.65);
          ctx.lineTo(obs.x + Math.cos(a) * r * 0.65, obs.y + Math.sin(a) * r * 0.65);
          ctx.stroke();
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawSurges(ctx, surges, conduits, board, time) {
    if (!surges || !board) return;

    for (const surge of surges) {
      if (surge.phase === SURGE_PHASE.IDLE || surge.phase === SURGE_PHASE.COOLDOWN) continue;
      const conduit = conduits[surge.conduitIndex];
      if (!conduit) continue;

      const x1 = conduit.slotXPositions[surge.startCol] - board.colSpacing * 0.36;
      const x2 = conduit.slotXPositions[surge.endCol] + board.colSpacing * 0.36;
      const w = x2 - x1;
      const h = 54;
      const y = conduit.y - h * 0.5;

      ctx.save();
      if (surge.phase === SURGE_PHASE.WARNING) {
        const blink = 0.3 + 0.3 * Math.sin(time * 12);
        this._roundRect(ctx, x1, y, w, h, 10);
        ctx.fillStyle = `rgba(255, 181, 71, ${blink * 0.45})`;
        ctx.fill();
        ctx.strokeStyle = GAME_CONFIG.COLORS.AMBER;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = GAME_CONFIG.COLORS.AMBER;
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`SURGE ${surge.phaseRemaining.toFixed(1)}s`, x1 + w * 0.5, y - 10);

        // Warning countdown progress bar
        const warnPct = Math.max(0, Math.min(1, surge.phaseRemaining / Math.max(0.1, surge.warningDuration)));
        ctx.fillStyle = 'rgba(255, 181, 71, 0.25)';
        ctx.fillRect(x1 + 8, y + h + 4, w - 16, 3);
        ctx.fillStyle = GAME_CONFIG.COLORS.AMBER;
        ctx.fillRect(x1 + 8, y + h + 4, (w - 16) * warnPct, 3);
      } else if (surge.phase === SURGE_PHASE.ACTIVE) {
        ctx.shadowColor = GAME_CONFIG.COLORS.MAGENTA;
        ctx.shadowBlur = 22;
        this._roundRect(ctx, x1, y, w, h, 10);
        ctx.fillStyle = 'rgba(240, 68, 200, 0.28)';
        ctx.fill();
        ctx.strokeStyle = GAME_CONFIG.COLORS.MAGENTA;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        // Jagged arc bolt inside surge zone
        ctx.beginPath();
        const segs = 9;
        for (let i = 0; i <= segs; i++) {
          const px = x1 + (w * i) / segs;
          const jitter = i === 0 || i === segs ? 0 : Math.sin(time * 42 + i * 3.1) * 11;
          if (i === 0) ctx.moveTo(px, conduit.y + jitter);
          else ctx.lineTo(px, conduit.y + jitter);
        }
        ctx.strokeStyle = '#FFD1F6';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        const surgeImg = this.assetLoader?.get('surgeEmblem');
        if (surgeImg) {
          ctx.drawImage(surgeImg, x1 + w * 0.5 - 14, y - 28, 28, 28);
        }
      }
      ctx.restore();
    }
  }

  drawBridges(ctx, bridges, conduits, time) {
    if (!bridges) return;

    for (const bridge of bridges) {
      const cA = conduits[bridge.conduitA];
      const cB = conduits[bridge.conduitB];
      if (!cA || !cB) continue;
      const x = cA.slotXPositions[bridge.colIndex];
      const y1 = cA.y;
      const y2 = cB.y;

      ctx.save();
      if (bridge.isStable) {
        ctx.shadowColor = GAME_CONFIG.COLORS.BRIDGE;
        ctx.shadowBlur = 18;
        ctx.strokeStyle = GAME_CONFIG.COLORS.BRIDGE;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x, y1);
        ctx.lineTo(x, y2);
        ctx.stroke();

        // Double-helix intertwined plasma strands
        for (const phase of [0, Math.PI]) {
          ctx.strokeStyle = phase === 0 ? '#E6FFF1' : '#00E5FF';
          ctx.lineWidth = phase === 0 ? 2 : 1.4;
          ctx.beginPath();
          for (let i = 0; i <= 12; i++) {
            const py = y1 + ((y2 - y1) * i) / 12;
            const amp = i === 0 || i === 12 ? 0 : Math.sin(time * 16 + i * 1.1 + phase) * 5.5;
            const px = x + amp;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }

        // Harmonic terminal pulse rings
        const ringR = 14 + Math.sin(time * 6) * 2.5;
        ctx.strokeStyle = 'rgba(102, 242, 163, 0.45)';
        ctx.lineWidth = 1.4;
        for (const ty of [y1, y2]) {
          ctx.beginPath();
          ctx.arc(x, ty, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (bridge.isMismatch) {
        ctx.strokeStyle = GAME_CONFIG.COLORS.AMBER;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, y1);
        ctx.lineTo(x, y2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        // Inactive socket guide with terminal nodes
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(x, y1);
        ctx.lineTo(x, y2);
        ctx.stroke();
        ctx.setLineDash([]);

        for (const ty of [y1, y2]) {
          ctx.beginPath();
          ctx.arc(x, ty, 10, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(102, 242, 163, 0.35)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  drawBeads(ctx, beads, selectedBeadId, hoveredBeadId, time, reducedMotion) {
    if (!beads) return;

    for (const bead of beads) {
      const floatY =
        bead.isDragging || reducedMotion
          ? 0
          : Math.sin(time * 2.2 + bead.phaseOffset) * 2.2;
      const cx = bead.x;
      const cy = bead.y + floatY;
      const r = bead.radius * (bead.scale || 1);
      const isPos = bead.polarity === POLARITY.POSITIVE;
      const mainColor = isPos ? GAME_CONFIG.COLORS.POSITIVE : GAME_CONFIG.COLORS.NEGATIVE;
      const isSelected = bead.id === selectedBeadId;
      const isHovered = bead.id === hoveredBeadId;

      ctx.save();

      // 3D contact drop shadow beneath sphere onto conduit rail
      ctx.beginPath();
      ctx.ellipse(cx + 2, cy + r * 0.72, r * 0.82, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(4, 8, 18, 0.55)';
      ctx.fill();

      // Outer energy corona + stabilized rotating arc
      ctx.shadowColor = bead.isStabilized ? GAME_CONFIG.COLORS.BRIDGE : mainColor;
      ctx.shadowBlur = bead.isDragging ? 26 : isSelected || isHovered ? 20 : 14;

      if (!reducedMotion) {
        ctx.beginPath();
        const coronaR = r + 3.5 + Math.sin(time * 4 + bead.phaseOffset) * 1.2;
        ctx.arc(cx, cy, coronaR, 0, Math.PI * 2);
        ctx.strokeStyle = bead.isStabilized
          ? 'rgba(102, 242, 163, 0.48)'
          : isPos
            ? 'rgba(255, 107, 107, 0.34)'
            : 'rgba(57, 217, 255, 0.34)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      if (bead.isStabilized && !reducedMotion) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(time * 1.8);
        ctx.beginPath();
        ctx.arc(0, 0, r + 8, 0, Math.PI * 0.75);
        ctx.strokeStyle = GAME_CONFIG.COLORS.BRIDGE;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      if (isSelected || isHovered) {
        ctx.beginPath();
        ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected ? GAME_CONFIG.COLORS.CYAN : 'rgba(234, 242, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();

        if (isSelected) {
          ctx.fillStyle = GAME_CONFIG.COLORS.CYAN;
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('◀', cx - r - 12, cy);
          ctx.fillText('▶', cx + r + 12, cy);
        }
      }

      // Bead metallic housing with vibrant multi-stop luminescence
      const grad = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.32, r * 0.12, cx, cy, r);
      if (isPos) {
        grad.addColorStop(0, '#FFD4D4');
        grad.addColorStop(0.42, '#FF6B6B');
        grad.addColorStop(0.82, '#C82D4F');
        grad.addColorStop(1, '#5B1826');
      } else {
        grad.addColorStop(0, '#D4FAFF');
        grad.addColorStop(0.42, '#39D9FF');
        grad.addColorStop(0.82, '#1E78D6');
        grad.addColorStop(1, '#0F3659');
      }

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Glossy top-left specular highlight
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.28, cy - r * 0.34, r * 0.34, r * 0.18, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.fill();

      // Crisp silhouette rim
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2;
      ctx.strokeStyle = bead.isStabilized ? GAME_CONFIG.COLORS.BRIDGE : '#EAF2FF';
      ctx.stroke();

      // Shape distinction for color-blind accessibility:
      // Positive = inner diamond frame; Negative = inner concentric ring
      ctx.strokeStyle = 'rgba(8, 13, 27, 0.45)';
      ctx.lineWidth = 1.5;
      if (isPos) {
        const d = r * 0.72;
        ctx.beginPath();
        ctx.moveTo(cx, cy - d);
        ctx.lineTo(cx + d, cy);
        ctx.lineTo(cx, cy + d);
        ctx.lineTo(cx - d, cy);
        ctx.closePath();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.68, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Value & Polarity sign
      ctx.fillStyle = '#080D1B';
      ctx.font = `700 ${Math.round(r * 0.62)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const sign = isPos ? '+' : '-';
      ctx.fillText(`${sign}${bead.value}`, cx, cy + 1);

      ctx.restore();
    }
  }

  _roundRect(ctx, x, y, w, h, r) {
    const safeW = Math.max(0, w);
    const safeH = Math.max(0, h);
    const rad = Math.max(0, Math.min(r, safeW * 0.5, safeH * 0.5));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + safeW - rad, y);
    ctx.quadraticCurveTo(x + safeW, y, x + safeW, y + rad);
    ctx.lineTo(x + safeW, y + safeH - rad);
    ctx.quadraticCurveTo(x + safeW, y + safeH, x + safeW - rad, y + safeH);
    ctx.lineTo(x + rad, y + safeH);
    ctx.quadraticCurveTo(x, y + safeH, x, y + safeH - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }
}
