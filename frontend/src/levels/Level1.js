import { POLARITY } from '../utils/constants.js';

export const Level1 = {
  id: 1,
  code: 'SECTOR 01',
  name: 'First Spark',
  difficulty: 'Easy',
  timeLimit: 180,
  maxEnergy: 100,
  moveEnergyCost: 0,
  parMoves: 5,
  conduitsCount: 2,
  columns: [
    { index: 0, targetSum: 3 },
    { index: 1, targetSum: 3 },
    { index: 2, targetSum: 4 },
  ],
  beads: [
    { id: 'l1-b1', value: 2, polarity: POLARITY.POSITIVE, conduitIndex: 0, colIndex: 1, targetCol: 0 },
    { id: 'l1-b2', value: 3, polarity: POLARITY.NEGATIVE, conduitIndex: 0, colIndex: 2, targetCol: 1 },
    { id: 'l1-b3', value: 1, polarity: POLARITY.NEGATIVE, conduitIndex: 1, colIndex: 0, targetCol: 0 },
    { id: 'l1-b4', value: 4, polarity: POLARITY.POSITIVE, conduitIndex: 1, colIndex: 1, targetCol: 2 },
  ],
  bridges: [
    { id: 'l1-br1', colIndex: 0, conduitA: 0, conduitB: 1 },
  ],
  obstacles: [],
  surges: [],
  tutorialHints: [
    'Slide the +2 red bead left into Column 01 to pair with -1 and ignite your first bridge.',
    'Balance Column 02 (REQ 3): slide the -3 cyan bead left into Column 02.',
    'Finish the circuit: slide the +4 red bead right into Column 03 (REQ 4).',
    'All columns balanced — relay stabilizing!',
  ],
};
