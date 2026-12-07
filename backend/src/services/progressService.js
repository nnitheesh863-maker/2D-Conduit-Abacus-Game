import { ApiError } from '../utils/ApiError.js';

// Authoritative server-side level blueprints so client scores/clears are verified
const LEVEL_RULES = {
  1: {
    timeLimit: 180,
    parMoves: 5,
    targets: [3, 3, 4],
    beads: {
      'l1-b1': { value: 2, polarity: 'positive', conduitIndex: 0 },
      'l1-b2': { value: 3, polarity: 'negative', conduitIndex: 0 },
      'l1-b3': { value: 1, polarity: 'negative', conduitIndex: 1 },
      'l1-b4': { value: 4, polarity: 'positive', conduitIndex: 1 },
    },
    bridges: [{ colIndex: 0, conduitA: 0, conduitB: 1 }],
  },
  2: {
    timeLimit: 150,
    parMoves: 8,
    targets: [7, 4, 2, 6],
    beads: {
      'l2-b1': { value: 3, polarity: 'positive', conduitIndex: 0 },
      'l2-b2': { value: 2, polarity: 'negative', conduitIndex: 0 },
      'l2-b3': { value: 4, polarity: 'negative', conduitIndex: 1 },
      'l2-b4': { value: 5, polarity: 'positive', conduitIndex: 1 },
      'l2-b5': { value: 4, polarity: 'positive', conduitIndex: 2 },
      'l2-b6': { value: 1, polarity: 'negative', conduitIndex: 2 },
    },
    bridges: [
      { colIndex: 0, conduitA: 0, conduitB: 1 },
      { colIndex: 3, conduitA: 1, conduitB: 2 },
    ],
  },
  3: {
    timeLimit: 135,
    parMoves: 10,
    targets: [6, 5, 9, 3],
    beads: {
      'l3-b1': { value: 4, polarity: 'positive', conduitIndex: 0 },
      'l3-b2': { value: 3, polarity: 'negative', conduitIndex: 0 },
      'l3-b3': { value: 2, polarity: 'negative', conduitIndex: 1 },
      'l3-b4': { value: 6, polarity: 'positive', conduitIndex: 1 },
      'l3-b5': { value: 1, polarity: 'positive', conduitIndex: 1 },
      'l3-b6': { value: 5, polarity: 'positive', conduitIndex: 2 },
      'l3-b7': { value: 2, polarity: 'negative', conduitIndex: 2 },
    },
    bridges: [
      { colIndex: 0, conduitA: 0, conduitB: 1 },
      { colIndex: 2, conduitA: 0, conduitB: 1 },
      { colIndex: 3, conduitA: 1, conduitB: 2 },
    ],
  },
  4: {
    timeLimit: 125,
    parMoves: 12,
    targets: [9, 5, 7, 11, 2],
    beads: {
      'l4-b1': { value: 5, polarity: 'positive', conduitIndex: 0 },
      'l4-b2': { value: 3, polarity: 'negative', conduitIndex: 0 },
      'l4-b3': { value: 2, polarity: 'positive', conduitIndex: 0 },
      'l4-b4': { value: 4, polarity: 'negative', conduitIndex: 1 },
      'l4-b5': { value: 3, polarity: 'positive', conduitIndex: 1 },
      'l4-b6': { value: 6, polarity: 'negative', conduitIndex: 1 },
      'l4-b7': { value: 2, polarity: 'negative', conduitIndex: 2 },
      'l4-b8': { value: 4, polarity: 'positive', conduitIndex: 2 },
      'l4-b9': { value: 5, polarity: 'positive', conduitIndex: 2 },
    },
    bridges: [
      { colIndex: 0, conduitA: 0, conduitB: 1 },
      { colIndex: 1, conduitA: 1, conduitB: 2 },
      { colIndex: 3, conduitA: 1, conduitB: 2 },
    ],
  },
  5: {
    timeLimit: 120,
    parMoves: 16,
    targets: [9, 11, 11, 6, 10],
    beads: {
      'l5-b1': { value: 4, polarity: 'positive', conduitIndex: 0 },
      'l5-b2': { value: 3, polarity: 'negative', conduitIndex: 0 },
      'l5-b3': { value: 5, polarity: 'positive', conduitIndex: 0 },
      'l5-b4': { value: 2, polarity: 'negative', conduitIndex: 1 },
      'l5-b5': { value: 6, polarity: 'positive', conduitIndex: 1 },
      'l5-b6': { value: 4, polarity: 'negative', conduitIndex: 1 },
      'l5-b7': { value: 5, polarity: 'negative', conduitIndex: 2 },
      'l5-b8': { value: 3, polarity: 'positive', conduitIndex: 2 },
      'l5-b9': { value: 2, polarity: 'positive', conduitIndex: 2 },
      'l5-b10': { value: 1, polarity: 'negative', conduitIndex: 2 },
      'l5-b11': { value: 3, polarity: 'positive', conduitIndex: 3 },
      'l5-b12': { value: 5, polarity: 'negative', conduitIndex: 3 },
      'l5-b13': { value: 4, polarity: 'positive', conduitIndex: 3 },
    },
    bridges: [
      { colIndex: 0, conduitA: 0, conduitB: 1 },
      { colIndex: 1, conduitA: 1, conduitB: 2 },
      { colIndex: 2, conduitA: 2, conduitB: 3 },
      { colIndex: 3, conduitA: 1, conduitB: 2 },
      { colIndex: 4, conduitA: 2, conduitB: 3 },
    ],
  },
  6: {
    timeLimit: 130,
    parMoves: 16,
    targets: [11, 8, 12, 5, 13],
    beads: {
      'l6-b1': { value: 6, polarity: 'positive', conduitIndex: 0 },
      'l6-b2': { value: 2, polarity: 'negative', conduitIndex: 0 },
      'l6-b3': { value: 3, polarity: 'positive', conduitIndex: 0 },
      'l6-b4': { value: 5, polarity: 'negative', conduitIndex: 1 },
      'l6-b5': { value: 4, polarity: 'positive', conduitIndex: 1 },
      'l6-b6': { value: 3, polarity: 'negative', conduitIndex: 1 },
      'l6-b7': { value: 4, polarity: 'positive', conduitIndex: 2 },
      'l6-b8': { value: 6, polarity: 'negative', conduitIndex: 2 },
      'l6-b9': { value: 5, polarity: 'positive', conduitIndex: 2 },
      'l6-b10': { value: 4, polarity: 'negative', conduitIndex: 3 },
      'l6-b11': { value: 2, polarity: 'positive', conduitIndex: 3 },
      'l6-b12': { value: 5, polarity: 'negative', conduitIndex: 3 },
    },
    bridges: [
      { colIndex: 0, conduitA: 0, conduitB: 1 },
      { colIndex: 1, conduitA: 2, conduitB: 3 },
      { colIndex: 2, conduitA: 0, conduitB: 1 },
      { colIndex: 4, conduitA: 2, conduitB: 3 },
    ],
  },
};

const memoryProgress = new Map();

export class ProgressService {
  constructor(models = null, leaderboardService = null) {
    this.models = models;
    this.leaderboardService = leaderboardService;
  }

  _useDb() {
    return Boolean(this.models?.isDbConnected?.());
  }

  verifyAndScore({ levelId, elapsedSeconds, moves, remainingEnergy, boardState }) {
    const rule = LEVEL_RULES[levelId];
    if (!rule) {
      throw new ApiError(400, `Unsupported level ${levelId}.`);
    }

    if (elapsedSeconds > rule.timeLimit + 2) {
      throw new ApiError(422, 'Submission exceeds sector countdown limit.');
    }

    const expectedBeadIds = Object.keys(rule.beads);
    if (boardState.length !== expectedBeadIds.length) {
      throw new ApiError(422, 'Board state bead count mismatch.');
    }

    const occupied = new Set();
    const colSums = Array(rule.targets.length).fill(0);
    const grid = new Map();

    for (const item of boardState) {
      const def = rule.beads[item.id];
      if (!def) {
        throw new ApiError(422, `Unknown bead identifier: ${item.id}`);
      }
      if (item.conduitIndex !== def.conduitIndex) {
        throw new ApiError(422, `Bead ${item.id} moved off its assigned conduit.`);
      }
      if (item.colIndex < 0 || item.colIndex >= rule.targets.length) {
        throw new ApiError(422, `Bead ${item.id} out of column bounds.`);
      }

      const slotKey = `${item.conduitIndex}:${item.colIndex}`;
      if (occupied.has(slotKey)) {
        throw new ApiError(422, `Overlapping beads at ${slotKey}.`);
      }
      occupied.add(slotKey);
      colSums[item.colIndex] += def.value;
      grid.set(slotKey, def);
    }

    for (let i = 0; i < rule.targets.length; i++) {
      if (colSums[i] !== rule.targets[i]) {
        throw new ApiError(
          422,
          `Column ${i + 1} sum (${colSums[i]}) does not match target (${rule.targets[i]}).`
        );
      }
    }

    for (const br of rule.bridges) {
      const a = grid.get(`${br.conduitA}:${br.colIndex}`);
      const b = grid.get(`${br.conduitB}:${br.colIndex}`);
      if (!a || !b || a.polarity === b.polarity) {
        throw new ApiError(422, `Bridge at column ${br.colIndex + 1} lacks opposite polarities.`);
      }
    }

    const timeRemaining = Math.max(0, rule.timeLimit - elapsedSeconds);
    const score = Math.max(
      100,
      Math.round(
        levelId * 500 +
          timeRemaining * 12 +
          remainingEnergy * 6 -
          Math.max(0, moves - rule.parMoves) * 20
      )
    );

    let stars = 1;
    if (remainingEnergy >= 60 && timeRemaining >= rule.timeLimit * 0.25) stars = 2;
    if (
      remainingEnergy >= 80 &&
      moves <= rule.parMoves + 3 &&
      timeRemaining >= rule.timeLimit * 0.4
    ) {
      stars = 3;
    }

    return { score, stars };
  }

  async getByPlayerId(playerId) {
    if (this._useDb()) {
      const { PlayerProgress } = this.models;
      const doc = await PlayerProgress.findOne({ playerId }).lean();
      if (!doc) {
        return { playerId, unlockedLevel: 1, completedLevels: {}, totalScore: 0 };
      }
      return {
        playerId: String(doc.playerId),
        unlockedLevel: doc.unlockedLevel,
        completedLevels: doc.completedLevels || {},
        totalScore: doc.totalScore || 0,
      };
    }

    return (
      memoryProgress.get(playerId) || {
        playerId,
        unlockedLevel: 1,
        completedLevels: {},
        totalScore: 0,
      }
    );
  }

  async recordClear({ playerId, callsign, levelId, elapsedSeconds, moves, remainingEnergy, boardState }) {
    const { score, stars } = this.verifyAndScore({
      levelId,
      elapsedSeconds,
      moves,
      remainingEnergy,
      boardState,
    });

    const existing = await this.getByPlayerId(playerId);
    const completed = { ...(existing.completedLevels || {}) };
    const prev = completed[levelId];

    completed[levelId] = {
      score: prev ? Math.max(prev.score, score) : score,
      stars: prev ? Math.max(prev.stars, stars) : stars,
      elapsedSeconds: prev ? Math.min(prev.elapsedSeconds, elapsedSeconds) : elapsedSeconds,
      moves: prev ? Math.min(prev.moves, moves) : moves,
      clearedAt: new Date().toISOString(),
    };

    const unlockedLevel = Math.min(
      6,
      Math.max(existing.unlockedLevel || 1, levelId < 6 ? levelId + 1 : 6)
    );
    const totalScore = Object.values(completed).reduce((acc, item) => acc + (item.score || 0), 0);

    const updated = { playerId, unlockedLevel, completedLevels: completed, totalScore };

    if (this._useDb()) {
      const { PlayerProgress } = this.models;
      await PlayerProgress.findOneAndUpdate(
        { playerId },
        { playerId, unlockedLevel, completedLevels: completed, totalScore },
        { upsert: true, new: true }
      );
    } else {
      memoryProgress.set(playerId, updated);
    }

    await this.leaderboardService?.upsertEntry({
      playerId,
      callsign: callsign || 'Operator',
      totalScore,
      highestLevel: unlockedLevel,
    });

    return { progress: updated, verifiedResult: { levelId, score, stars } };
  }
}

export { LEVEL_RULES };
