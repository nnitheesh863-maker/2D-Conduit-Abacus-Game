import { EVENTS } from '../utils/constants.js';

export class ObjectiveManager {
  constructor(eventBus) {
    this.eventBus = eventBus;
  }

  evaluate({ columns, bridges }) {
    const colsDone = columns.filter((c) => c.isSatisfied).length;
    const bridgesDone = bridges.filter((b) => b.isStable).length;
    const total = columns.length + bridges.length;
    const completed = colsDone + bridgesDone;

    const progress = {
      columnsSolved: colsDone,
      totalColumns: columns.length,
      bridgesFormed: bridgesDone,
      totalBridges: bridges.length,
      percent: total > 0 ? Math.round((completed / total) * 100) : 0,
      allComplete: completed === total,
    };

    this.eventBus?.emit(EVENTS.OBJECTIVE_PROGRESS, progress);
    return progress;
  }
}
