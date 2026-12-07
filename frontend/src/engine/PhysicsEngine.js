import { GAME_CONFIG } from '../config/gameConfig.js';
import { clamp } from '../utils/math.js';

export class PhysicsEngine {
  constructor(collisionSystem) {
    this.collisionSystem = collisionSystem;
  }

  moveDraggedBead(bead, desiredX, context) {
    const clampedX = this.collisionSystem.clampBeadX(bead, desiredX, context);
    bead.vx = (clampedX - bead.x) * GAME_CONFIG.PHYSICS.DRAG_RESPONSIVENESS;
    bead.x = clampedX;
    bead.targetX = clampedX;
  }

  canOccupySlot(bead, targetCol, context) {
    const { minCol, maxCol } = this.collisionSystem.getReachableColRange(bead, context);
    return targetCol >= minCol && targetCol <= maxCol;
  }

  snapBeadToNearestOpenSlot(bead, context) {
    const { conduit } = context;
    const { minCol, maxCol } = this.collisionSystem.getReachableColRange(bead, context);
    let bestCol = clamp(bead.colIndex, minCol, maxCol);
    let bestDist = Infinity;

    for (let col = minCol; col <= maxCol; col++) {
      const slotX = conduit.slotXPositions[col];
      const d = Math.abs(bead.x - slotX);
      if (d < bestDist) {
        bestDist = d;
        bestCol = col;
      }
    }

    bead.colIndex = bestCol;
    bead.targetX = conduit.slotXPositions[bestCol];
    return bestCol;
  }

  update(dt, { beads, conduits, obstacles, draggedBead }) {
    const stiffness = GAME_CONFIG.PHYSICS.SPRING_STIFFNESS;
    const damping = GAME_CONFIG.PHYSICS.SPRING_DAMPING;

    for (const bead of beads) {
      if (draggedBead && bead.id === draggedBead.id) continue;
      const conduit = conduits[bead.conduitIndex];
      if (!conduit) continue;

      bead.y = conduit.y;
      const dx = bead.targetX - bead.x;
      const accel = dx * stiffness - bead.vx * damping;
      bead.vx += accel * dt;
      const nextX = bead.x + bead.vx * dt;

      const clamped = this.collisionSystem.clampBeadX(bead, nextX, {
        conduit,
        beads,
        obstacles,
      });
      if (clamped !== nextX) {
        bead.vx *= -0.2;
      }
      bead.x = clamped;

      if (Math.abs(bead.targetX - bead.x) < GAME_CONFIG.PHYSICS.SNAP_EPSILON && Math.abs(bead.vx) < 2) {
        bead.x = bead.targetX;
        bead.vx = 0;
      }

      // Smoothly settle visual scale back to 1.0
      bead.scale += (1 - (bead.scale || 1)) * Math.min(1, dt * 14);
    }
  }
}
