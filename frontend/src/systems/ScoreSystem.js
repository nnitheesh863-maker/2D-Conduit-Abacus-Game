export class ScoreSystem {
  calculate({ levelDef, timeRemaining, elapsedSeconds, moves, energy }) {
    const base = levelDef.id * 500;
    const timeBonus = Math.round(Math.max(0, timeRemaining) * 12);
    const energyBonus = Math.round(Math.max(0, energy) * 6);
    const parMoves = levelDef.parMoves || 8;
    const movePenalty = Math.max(0, moves - parMoves) * 20;
    const score = Math.max(100, base + timeBonus + energyBonus - movePenalty);

    let stars = 1;
    if (energy >= 60 && timeRemaining >= levelDef.timeLimit * 0.25) {
      stars = 2;
    }
    if (energy >= 80 && moves <= parMoves + 3 && timeRemaining >= levelDef.timeLimit * 0.4) {
      stars = 3;
    }

    return {
      score,
      stars,
      elapsedSeconds: Math.round(elapsedSeconds * 10) / 10,
      moves,
      remainingEnergy: Math.round(energy),
      breakdown: {
        base,
        timeBonus,
        energyBonus,
        movePenalty,
      },
    };
  }
}
