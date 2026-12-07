import { POLARITY } from '../utils/constants.js';

export const Level2 = {
  id: 2,
  code: 'SECTOR 02',
  name: 'Dual Circuit',
  difficulty: 'Easy-Medium',
  timeLimit: 180,
  maxEnergy: 100,
  moveEnergyCost: 0,
  parMoves: 8,
  conduitsCount: 3,
  columns: [
    { index: 0, targetSum: 7 },
    { index: 1, targetSum: 4 },
    { index: 2, targetSum: 2 },
    { index: 3, targetSum: 6 },
  ],
  beads: [
    { id: 'l2-b1', value: 3, polarity: POLARITY.POSITIVE, conduitIndex: 0, colIndex: 1, targetCol: 0 },
    { id: 'l2-b2', value: 2, polarity: POLARITY.NEGATIVE, conduitIndex: 0, colIndex: 3, targetCol: 2 },
    { id: 'l2-b3', value: 4, polarity: POLARITY.NEGATIVE, conduitIndex: 1, colIndex: 1, targetCol: 0 },
    { id: 'l2-b4', value: 5, polarity: POLARITY.POSITIVE, conduitIndex: 1, colIndex: 2, targetCol: 3 },
    { id: 'l2-b5', value: 4, polarity: POLARITY.POSITIVE, conduitIndex: 2, colIndex: 0, targetCol: 1 },
    { id: 'l2-b6', value: 1, polarity: POLARITY.NEGATIVE, conduitIndex: 2, colIndex: 2, targetCol: 3 },
  ],
  bridges: [
    { id: 'l2-br1', colIndex: 0, conduitA: 0, conduitB: 1 },
    { id: 'l2-br2', colIndex: 3, conduitA: 1, conduitB: 2 },
  ],
  obstacles: [],
  surges: [
    {
      id: 'l2-s1',
      conduitIndex: 1,
      startCol: 2,
      endCol: 2,
      warningDuration: 2.6,
      activeDuration: 1.5,
      cooldownDuration: 5.5,
      initialDelay: 3.5,
    },
  ],
};
