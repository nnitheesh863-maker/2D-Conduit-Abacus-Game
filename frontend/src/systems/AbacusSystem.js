import { EVENTS } from '../utils/constants.js';

export class AbacusSystem {
  constructor(eventBus, audioManager = null) {
    this.eventBus = eventBus;
    this.audioManager = audioManager;
  }

  evaluate(columns, beads, { silent = false } = {}) {
    let satisfiedCount = 0;

    for (const col of columns) {
      const prevSatisfied = col.isSatisfied;
      const columnBeads = beads.filter((b) => b.colIndex === col.index);
      col.beadValues = columnBeads.map((b) => b.value);
      col.currentSum = col.beadValues.reduce((sum, v) => sum + v, 0);
      col.isSatisfied = col.currentSum === col.targetSum;

      if (col.isSatisfied) {
        satisfiedCount += 1;
        if (!silent && !prevSatisfied) {
          this.audioManager?.playObjectiveComplete();
          this.eventBus?.emit(EVENTS.COLUMN_COMPLETED, { column: col });
        }
      }
    }

    return {
      satisfiedCount,
      totalColumns: columns.length,
      allSatisfied: satisfiedCount === columns.length,
    };
  }
}
