const memoryLeaderboard = new Map();

export class LeaderboardService {
  constructor(models = null) {
    this.models = models;
  }

  _useDb() {
    return Boolean(this.models?.isDbConnected?.());
  }

  async upsertEntry({ playerId, callsign, totalScore, highestLevel }) {
    if (this._useDb()) {
      const { Leaderboard } = this.models;
      return Leaderboard.findOneAndUpdate(
        { playerId },
        { playerId, callsign, totalScore, highestLevel, updatedAt: new Date() },
        { upsert: true, new: true }
      ).lean();
    }

    const entry = {
      playerId,
      callsign,
      totalScore,
      highestLevel,
      updatedAt: new Date().toISOString(),
    };
    memoryLeaderboard.set(playerId, entry);
    return entry;
  }

  async getTop(limit = 10) {
    const safeLimit = Math.min(Math.max(1, Number(limit) || 10), 50);

    if (this._useDb()) {
      const { Leaderboard } = this.models;
      return Leaderboard.find({})
        .sort({ totalScore: -1, updatedAt: 1 })
        .limit(safeLimit)
        .select('playerId callsign totalScore highestLevel updatedAt')
        .lean();
    }

    return Array.from(memoryLeaderboard.values())
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, safeLimit);
  }
}
