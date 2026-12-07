import { clamp } from '../utils/math.js';

export class CollisionSystem {
  getReachableColRange(bead, { conduit, beads, obstacles }) {
    const maxCol = conduit.slotXPositions.length - 1;
    let minCol = 0;
    let upperCol = maxCol;

    // Neighbor beads on the same conduit block passing through
    for (const other of beads) {
      if (other.id === bead.id || other.conduitIndex !== bead.conduitIndex) continue;
      if (other.colIndex < bead.colIndex) {
        minCol = Math.max(minCol, other.colIndex + 1);
      } else if (other.colIndex > bead.colIndex) {
        upperCol = Math.min(upperCol, other.colIndex - 1);
      }
    }

    // Static barriers between columns on the same conduit block crossing
    for (const obs of obstacles) {
      if (obs.type !== 'barrier' || obs.conduitIndex !== bead.conduitIndex) continue;
      if (obs.afterCol < bead.colIndex) {
        minCol = Math.max(minCol, obs.afterCol + 1);
      } else if (obs.afterCol >= bead.colIndex) {
        upperCol = Math.min(upperCol, obs.afterCol);
      }
    }

    return { minCol, maxCol: upperCol };
  }

  getPermittedXRange(bead, { conduit, beads, obstacles }) {
    const { minCol, maxCol } = this.getReachableColRange(bead, { conduit, beads, obstacles });
    let minX = conduit.slotXPositions[minCol] ?? conduit.minX;
    let maxX = conduit.slotXPositions[maxCol] ?? conduit.maxX;

    for (const other of beads) {
      if (other.id === bead.id || other.conduitIndex !== bead.conduitIndex) continue;
      const gap = bead.radius + other.radius + 4;
      if (other.colIndex < bead.colIndex) {
        minX = Math.max(minX, other.x + gap);
      } else if (other.colIndex > bead.colIndex) {
        maxX = Math.min(maxX, other.x - gap);
      }
    }

    for (const obs of obstacles) {
      if (obs.type !== 'barrier' || obs.conduitIndex !== bead.conduitIndex) continue;
      const pad = bead.radius + (obs.width || 16) * 0.5 + 3;
      if (obs.afterCol < bead.colIndex) {
        minX = Math.max(minX, obs.x + pad);
      } else {
        maxX = Math.min(maxX, obs.x - pad);
      }
    }

    if (minX > maxX) {
      const center = conduit.slotXPositions[bead.colIndex] ?? bead.x;
      return { minX: center, maxX: center };
    }
    return { minX, maxX };
  }

  clampBeadX(bead, desiredX, context) {
    const { minX, maxX } = this.getPermittedXRange(bead, context);
    return clamp(desiredX, minX, maxX);
  }
}
