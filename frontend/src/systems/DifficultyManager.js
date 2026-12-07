export class DifficultyManager {
  getModifiers(levelId) {
    if (levelId <= 1) {
      return { warningMultiplier: 1.2, surgeSpeedMultiplier: 0.85, label: 'Easy' };
    }
    if (levelId === 2) {
      return { warningMultiplier: 1.05, surgeSpeedMultiplier: 1.0, label: 'Easy-Medium' };
    }
    if (levelId === 3) {
      return { warningMultiplier: 1.0, surgeSpeedMultiplier: 1.0, label: 'Medium' };
    }
    return { warningMultiplier: 0.95, surgeSpeedMultiplier: 1.08, label: 'Hard' };
  }
}
