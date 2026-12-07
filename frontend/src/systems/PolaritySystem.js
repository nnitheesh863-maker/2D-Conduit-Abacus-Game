import { GAME_CONFIG } from '../config/gameConfig.js';
import { EVENTS } from '../utils/constants.js';
import { oppositePolarity } from '../utils/helpers.js';

export class PolaritySystem {
  constructor(eventBus, audioManager = null, particleSystem = null) {
    this.eventBus = eventBus;
    this.audioManager = audioManager;
    this.particleSystem = particleSystem;
  }

  evaluate(bridges, beads, conduits, { silent = false } = {}) {
    for (const bead of beads) {
      bead.isStabilized = false;
    }

    let stableCount = 0;

    for (const bridge of bridges) {
      const prevStable = bridge.isStable;
      const beadA = beads.find(
        (b) => b.conduitIndex === bridge.conduitA && b.colIndex === bridge.colIndex
      );
      const beadB = beads.find(
        (b) => b.conduitIndex === bridge.conduitB && b.colIndex === bridge.colIndex
      );

      if (beadA && beadB) {
        if (oppositePolarity(beadA.polarity, beadB.polarity)) {
          bridge.isStable = true;
          bridge.isMismatch = false;
          beadA.isStabilized = true;
          beadB.isStabilized = true;
          stableCount += 1;

          if (!silent && !prevStable) {
            this.audioManager?.playBridgeFormed();
            const cA = conduits?.[bridge.conduitA];
            const cB = conduits?.[bridge.conduitB];
            if (cA && cB) {
              const bx = cA.slotXPositions[bridge.colIndex];
              const by = (cA.y + cB.y) * 0.5;
              this.particleSystem?.burst(bx, by, GAME_CONFIG.COLORS.BRIDGE, 18);
              this.particleSystem?.spawnRing(bx, by, GAME_CONFIG.COLORS.BRIDGE, 78, 0.55);
            }
            this.eventBus?.emit(EVENTS.BRIDGE_FORMED, { bridge, beadA, beadB });
          }
        } else {
          bridge.isStable = false;
          bridge.isMismatch = true;
          if (!silent && prevStable) {
            this.eventBus?.emit(EVENTS.BRIDGE_BROKEN, { bridge });
          }
        }
      } else {
        bridge.isStable = false;
        bridge.isMismatch = false;
        if (!silent && prevStable) {
          this.eventBus?.emit(EVENTS.BRIDGE_BROKEN, { bridge });
        }
      }
    }

    return {
      stableCount,
      totalBridges: bridges.length,
      allStable: stableCount === bridges.length,
    };
  }
}
