import { Bead } from '../entities/Bead.js';
import { Conduit } from '../entities/Conduit.js';
import { ElectricalSurge } from '../entities/ElectricalSurge.js';
import { EnergyBridge } from '../entities/EnergyBridge.js';
import { Obstacle } from '../entities/Obstacle.js';
import { RelayColumn } from '../entities/RelayColumn.js';
import { Level1 } from '../levels/Level1.js';
import { Level2 } from '../levels/Level2.js';
import { Level3 } from '../levels/Level3.js';
import { Level4 } from '../levels/Level4.js';
import { Level5 } from '../levels/Level5.js';
import { Level6 } from '../levels/Level6.js';

const LEVELS = [Level1, Level2, Level3, Level4, Level5, Level6];

export class LevelManager {
  constructor(difficultyManager = null) {
    this.difficultyManager = difficultyManager;
  }

  getLevelDefinition(levelId) {
    const found = LEVELS.find((l) => l.id === Number(levelId)) || Level1;
    return structuredClone(found);
  }

  getAllLevels() {
    return LEVELS;
  }

  buildEntities(def, board) {
    const modifiers = this.difficultyManager?.getModifiers(def.id) || {
      warningMultiplier: 1,
      surgeSpeedMultiplier: 1,
    };

    const conduits = Array.from({ length: def.conduitsCount }, (_, idx) => {
      const c = new Conduit({ index: idx });
      c.syncLayout(board);
      return c;
    });

    const columns = def.columns.map(
      (colDef) =>
        new RelayColumn({
          index: colDef.index,
          targetSum: colDef.targetSum,
          x: board.slotXPositions[colDef.index],
        })
    );

    const beads = def.beads.map((bDef, idx) => {
      const conduit = conduits[bDef.conduitIndex];
      const x = conduit.slotXPositions[bDef.colIndex];
      return new Bead({
        ...bDef,
        x,
        y: conduit.y,
        radius: board.beadRadius,
        phaseOffset: idx * 0.9,
      });
    });

    const bridges = def.bridges.map((br) => new EnergyBridge(br));

    const obstacles = (def.obstacles || []).map((oDef) => {
      const obs = new Obstacle({
        ...oDef,
        speed: (oDef.speed || 1) * modifiers.surgeSpeedMultiplier,
      });
      obs.syncLayout(conduits, board);
      return obs;
    });

    const surges = (def.surges || []).map(
      (sDef) =>
        new ElectricalSurge({
          ...sDef,
          warningDuration: sDef.warningDuration * modifiers.warningMultiplier,
        })
    );

    return { conduits, columns, beads, bridges, obstacles, surges };
  }
}
