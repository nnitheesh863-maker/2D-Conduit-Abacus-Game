import { GAME_CONFIG } from '../config/gameConfig.js';
import { generatePlayerTag } from '../utils/helpers.js';

const DEFAULT_SAVE = {
  playerId: null,
  playerToken: null,
  callsign: generatePlayerTag(),
  unlockedLevel: 1,
  completedLevels: {},
  totalScore: 0,
};

const DEFAULT_SETTINGS = {
  masterVolume: 0.75,
  sfxVolume: 0.85,
  musicVolume: 0.45,
  muted: false,
  reducedMotion: false,
  showHints: true,
};

export class StorageService {
  loadProgress() {
    try {
      const raw = localStorage.getItem(GAME_CONFIG.STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SAVE, completedLevels: {} };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return { ...DEFAULT_SAVE, completedLevels: {} };
      }
      const unlocked = Math.min(6, Math.max(1, Number(parsed.unlockedLevel) || 1));
      return {
        ...DEFAULT_SAVE,
        ...parsed,
        unlockedLevel: unlocked,
        completedLevels:
          parsed.completedLevels && typeof parsed.completedLevels === 'object'
            ? parsed.completedLevels
            : {},
      };
    } catch {
      return { ...DEFAULT_SAVE, completedLevels: {} };
    }
  }

  saveProgress(progress) {
    try {
      localStorage.setItem(GAME_CONFIG.STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }

  recordLevelClear(levelId, result) {
    const progress = this.loadProgress();
    const prev = progress.completedLevels[levelId];
    const bestScore = prev ? Math.max(prev.score, result.score) : result.score;
    const bestStars = prev ? Math.max(prev.stars, result.stars) : result.stars;
    const bestTime = prev ? Math.min(prev.elapsedSeconds, result.elapsedSeconds) : result.elapsedSeconds;

    progress.completedLevels[levelId] = {
      score: bestScore,
      stars: bestStars,
      elapsedSeconds: bestTime,
      moves: prev ? Math.min(prev.moves, result.moves) : result.moves,
      clearedAt: new Date().toISOString(),
    };

    if (levelId >= progress.unlockedLevel && levelId < 6) {
      progress.unlockedLevel = levelId + 1;
    }

    progress.totalScore = Object.values(progress.completedLevels).reduce(
      (sum, entry) => sum + (entry.score || 0),
      0
    );

    this.saveProgress(progress);
    return progress;
  }

  loadSettings() {
    try {
      const raw = localStorage.getItem(GAME_CONFIG.SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  saveSettings(settings) {
    try {
      localStorage.setItem(GAME_CONFIG.SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }

  resetProgress() {
    const fresh = { ...DEFAULT_SAVE, callsign: this.loadProgress().callsign, completedLevels: {} };
    this.saveProgress(fresh);
    return fresh;
  }

  hasSeenGuidelines() {
    try {
      return localStorage.getItem('conduit_abacus_guidelines_seen') === '1';
    } catch {
      return true;
    }
  }

  markGuidelinesSeen() {
    try {
      localStorage.setItem('conduit_abacus_guidelines_seen', '1');
    } catch {
      // Ignore
    }
  }
}
