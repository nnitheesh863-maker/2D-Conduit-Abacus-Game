import { AssetLoader } from './core/AssetLoader.js';
import { AudioManager } from './core/AudioManager.js';
import { EventBus } from './core/EventBus.js';
import { Game } from './core/Game.js';
import { GameLoop } from './core/GameLoop.js';
import { GameState } from './core/GameState.js';
import { InputManager } from './core/InputManager.js';
import { AnimationManager } from './engine/AnimationManager.js';
import { Camera } from './engine/Camera.js';
import { CollisionSystem } from './engine/CollisionSystem.js';
import { ParticleSystem } from './engine/ParticleSystem.js';
import { PhysicsEngine } from './engine/PhysicsEngine.js';
import { BackgroundRenderer } from './rendering/BackgroundRenderer.js';
import { EffectsRenderer } from './rendering/EffectsRenderer.js';
import { EntityRenderer } from './rendering/EntityRenderer.js';
import { Renderer } from './rendering/Renderer.js';
import { ApiService } from './services/ApiService.js';
import { SocketService } from './services/SocketService.js';
import { StorageService } from './services/StorageService.js';
import { AbacusSystem } from './systems/AbacusSystem.js';
import { DifficultyManager } from './systems/DifficultyManager.js';
import { LevelManager } from './systems/LevelManager.js';
import { ObjectiveManager } from './systems/ObjectiveManager.js';
import { PolaritySystem } from './systems/PolaritySystem.js';
import { ScoreSystem } from './systems/ScoreSystem.js';
import { GameHUD } from './ui/GameHUD.js';
import { GameOverScreen } from './ui/GameOverScreen.js';
import { LevelSelection } from './ui/LevelSelection.js';
import { LoadingScreen } from './ui/LoadingScreen.js';
import { MainMenu } from './ui/MainMenu.js';
import { PauseMenu } from './ui/PauseMenu.js';
import { SettingsMenu } from './ui/SettingsMenu.js';
import { TutorialUI } from './ui/TutorialUI.js';
import { VictoryScreen } from './ui/VictoryScreen.js';
import { EVENTS, GAME_STATES } from './utils/constants.js';
import { createEl, isReducedMotion } from './utils/helpers.js';

export class ConduitAbacusApp {
  constructor(services = {}) {
    this.canvas = document.getElementById('game-canvas');
    this.hudRoot = document.getElementById('hud-root');
    this.screenRoot = document.getElementById('screen-root');
    this.introOverlay = document.getElementById('intro-overlay');
    this.toastRegion = document.getElementById('toast-region');

    this.eventBus = new EventBus();
    this.gameState = new GameState(this.eventBus);
    this.storage = new StorageService();
    this.settings = this.storage.loadSettings();
    this.progress = this.storage.loadProgress();

    this.audioManager = services.audioManager || new AudioManager(this.settings);
    this.apiService = services.apiService || new ApiService();
    this.socketService = services.socketService || new SocketService(this.eventBus);

    this.assetLoader = new AssetLoader();
    this.camera = new Camera();
    this.animationManager = new AnimationManager();
    this.collisionSystem = new CollisionSystem();
    this.physicsEngine = new PhysicsEngine(this.collisionSystem);
    this.particleSystem = new ParticleSystem();
    this.backgroundRenderer = new BackgroundRenderer(this.assetLoader);
    this.entityRenderer = new EntityRenderer(this.assetLoader);
    this.effectsRenderer = new EffectsRenderer();
    this.renderer = new Renderer(this.canvas, {
      backgroundRenderer: this.backgroundRenderer,
      entityRenderer: this.entityRenderer,
      effectsRenderer: this.effectsRenderer,
      camera: this.camera,
    });

    this.abacusSystem = new AbacusSystem(this.eventBus, this.audioManager);
    this.polaritySystem = new PolaritySystem(this.eventBus, this.audioManager, this.particleSystem);
    this.scoreSystem = new ScoreSystem();
    this.objectiveManager = new ObjectiveManager(this.eventBus);
    this.difficultyManager = new DifficultyManager();
    this.levelManager = new LevelManager(this.difficultyManager);

    this.game = new Game({
      eventBus: this.eventBus,
      gameState: this.gameState,
      renderer: this.renderer,
      backgroundRenderer: this.backgroundRenderer,
      camera: this.camera,
      animationManager: this.animationManager,
      physicsEngine: this.physicsEngine,
      particleSystem: this.particleSystem,
      abacusSystem: this.abacusSystem,
      polaritySystem: this.polaritySystem,
      scoreSystem: this.scoreSystem,
      objectiveManager: this.objectiveManager,
      levelManager: this.levelManager,
      difficultyManager: this.difficultyManager,
      audioManager: this.audioManager,
      storage: this.storage,
    });
    this.game.reducedMotion = Boolean(this.settings.reducedMotion || isReducedMotion());

    this._initUI();
    this._bindEvents();

    this.inputManager = new InputManager(this.canvas, {
      onPointerDown: (pt, ev) => {
        this.audioManager?.markUserGesture();
        this.game.onPointerDown(pt, ev);
      },
      onPointerMove: (pt) => this.game.onPointerMove(pt),
      onPointerHover: (pt) => this.game.onPointerHover(pt),
      onPointerUp: (pt) => this.game.onPointerUp(pt),
      onKeyDown: (ev) => this._handleGlobalKey(ev),
    });

    this.loop = new GameLoop(
      (dt, t) => this.game.update(dt, t),
      (t) => this.game.render(t)
    );
  }

  _initUI() {
    this.hud = new GameHUD(this.hudRoot, this.eventBus, {
      onHint: () => {
        this.audioManager?.playClick();
        const hint = this.game.getHintText();
        if (hint) this.showToast(hint, 'info');
      },
      onPause: () => this.pauseGame(),
      onRestart: () => {
        this.audioManager?.playClick();
        this.startLevel(this.gameState.activeLevelId);
      },
      onToggleMute: () => this.toggleMute(),
    });
    this.hud.setMuted(Boolean(this.settings.muted));

    this.loadingScreen = new LoadingScreen();
    this.mainMenu = new MainMenu({
      onStart: (levelId) => {
        this.audioManager?.playClick();
        this.startLevel(levelId);
      },
      onLevelSelect: () => {
        this.audioManager?.playClick();
        this.gameState.setState(GAME_STATES.LEVEL_SELECT);
      },
      onHowToPlay: () => {
        this.audioManager?.playClick();
        this.gameState.pushOverlay('HOW_TO_PLAY');
        this._renderScreen();
      },
      onSettings: () => {
        this.audioManager?.playClick();
        this.gameState.pushOverlay('SETTINGS');
        this._renderScreen();
      },
      onCredits: () => {
        this.audioManager?.playClick();
        this._openCredits();
      },
      onSkipIntro: () => {
        this.audioManager?.startAmbience();
        if (!this.storage.hasSeenGuidelines()) {
          this.storage.markGuidelinesSeen();
          this.gameState.pushOverlay('HOW_TO_PLAY');
        }
        this._renderScreen();
      },
    });

    this.levelSelection = new LevelSelection({
      onSelectLevel: (levelId) => {
        this.audioManager?.playClick();
        this.startLevel(levelId);
      },
      onBack: () => {
        this.audioManager?.playClick();
        this.gameState.setState(GAME_STATES.MENU);
      },
    });

    this.pauseMenu = new PauseMenu({
      onResume: () => this.resumeGame(),
      onRestart: () => {
        this.audioManager?.playClick();
        this.startLevel(this.gameState.activeLevelId);
      },
      onSettings: () => {
        this.audioManager?.playClick();
        this.gameState.pushOverlay('SETTINGS');
        this._renderScreen();
      },
      onQuit: () => {
        this.audioManager?.playClick();
        this.gameState.clearOverlays();
        this.tutorialUI.hideLiveHint();
        this.gameState.setState(GAME_STATES.MENU);
      },
    });

    this.settingsMenu = new SettingsMenu({
      onUpdateSettings: (patch) => {
        this.settings = { ...this.settings, ...patch };
        this.storage.saveSettings(this.settings);
        this.game.reducedMotion = Boolean(this.settings.reducedMotion || isReducedMotion());
        this.audioManager?.applySettings(this.settings);
        this.eventBus.emit(EVENTS.SETTINGS_CHANGED, this.settings);
      },
      onUpdateCallsign: (callsign) => {
        this.progress.callsign = callsign;
        this.storage.saveProgress(this.progress);
        this.apiService?.syncPlayer(this.progress).catch(() => {});
      },
      onResetProgress: () => {
        this.progress = this.storage.resetProgress();
        this.showToast('Local substation progress cleared.', 'warning');
      },
      onBack: () => {
        this.audioManager?.playClick();
        this.gameState.popOverlay();
        this._renderScreen();
      },
    });

    this.tutorialUI = new TutorialUI({
      onBack: () => {
        this.audioManager?.playClick();
        this.gameState.popOverlay();
        this._renderScreen();
      },
      onStartGuided: () => {
        this.audioManager?.playClick();
        this.startLevel(1);
      },
    });

    this.victoryScreen = new VictoryScreen({
      onNextLevel: (nextId) => {
        this.audioManager?.playClick();
        this.startLevel(nextId);
      },
      onReplay: (levelId) => {
        this.audioManager?.playClick();
        this.startLevel(levelId);
      },
      onMainMenu: () => {
        this.audioManager?.playClick();
        this.gameState.setState(GAME_STATES.MENU);
      },
    });

    this.gameOverScreen = new GameOverScreen({
      onRetry: (levelId) => {
        this.audioManager?.playClick();
        this.startLevel(levelId);
      },
      onMainMenu: () => {
        this.audioManager?.playClick();
        this.gameState.setState(GAME_STATES.MENU);
      },
    });
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.game.resize());
    const unlockAudio = () => this.audioManager?.markUserGesture();
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    this.eventBus.on(EVENTS.STATE_CHANGED, () => this._renderScreen());
    this.eventBus.on(EVENTS.TOAST, ({ message, tone }) => this.showToast(message, tone));

    this.eventBus.on(EVENTS.HUD_UPDATE, (snap) => {
      if (this.gameState.is(GAME_STATES.TUTORIAL) && this.settings.showHints && snap.tutorialHint) {
        this.tutorialUI.showLiveHint(
          snap.tutorialHint,
          this.game.tutorialStep,
          this.game.activeLevelDef?.tutorialHints?.length || 4
        );
      } else {
        this.tutorialUI.hideLiveHint();
      }
    });

    this.eventBus.on(EVENTS.LEVEL_COMPLETED, (result) => {
      this.tutorialUI.hideLiveHint();
      this.progress = this.storage.recordLevelClear(result.levelId, result);
      this.apiService?.submitProgress(this.progress, result).catch(() => {});
      this.socketService?.emitProgress(result);
      this._renderScreen(result);
    });

    this.eventBus.on(EVENTS.GAME_OVER, (payload) => {
      this.tutorialUI.hideLiveHint();
      this._renderScreen(payload);
    });
  }

  async start() {
    this.finishIntro = this.loadingScreen.playBootSequence(this.introOverlay, () => {
      this.audioManager?.startAmbience();
      if (!this.storage.hasSeenGuidelines()) {
        this.storage.markGuidelinesSeen();
        this.gameState.pushOverlay('HOW_TO_PLAY');
      }
      this._renderScreen();
    });
    await this.assetLoader.loadAll((ratio, done, total) => {
      this.loadingScreen.updateLoadProgress(ratio, done, total);
    });
    this.game.resize();
    this.loop.start();

    this.apiService?.ensurePlayer(this.progress).then((updated) => {
      if (updated) {
        this.progress = updated;
        this.storage.saveProgress(updated);
      }
    }).catch(() => {});

    this.socketService?.connect(this.progress.callsign);
  }

  startLevel(levelId) {
    this.gameState.clearOverlays();
    this.audioManager?.startAmbience();
    const def = this.levelManager.getLevelDefinition(levelId);
    if (def.is3D) {
      this.audioManager?.playReactorIgnite();
    }
    this.loadingScreen.playSectorTransition(this.introOverlay, def, () => {
      this.game.loadLevel(levelId);
      this.socketService?.joinSector(levelId, this.progress.callsign);
    });
  }

  pauseGame() {
    if (!this.gameState.isPlaying()) return;
    this.audioManager?.playClick();
    this.gameState.setState(GAME_STATES.PAUSED);
  }

  resumeGame() {
    if (!this.gameState.is(GAME_STATES.PAUSED)) return;
    this.audioManager?.playClick();
    const target =
      this.gameState.activeLevelId === 1 ? GAME_STATES.TUTORIAL : GAME_STATES.PLAYING;
    this.gameState.setState(target);
  }

  async _openCredits() {
    let entries = [];
    if (this.apiService) {
      entries = await this.apiService.getLeaderboard().catch(() => []);
    }
    this.gameState.pushOverlay('CREDITS');
    this._renderScreen({ leaderboard: entries });
  }

  _renderScreen(payload = {}) {
    const topOverlay = this.gameState.screenStack[this.gameState.screenStack.length - 1];
    const state = this.gameState.current;

    if (this.gameState.isPlaying()) {
      this.hud.show();
    } else {
      this.hud.hide();
    }

    if (!topOverlay && this.gameState.isPlaying()) {
      this.mainMenu.stopModels();
      this.screenRoot.innerHTML = '';
      this.screenRoot.classList.remove('is-active');
      return;
    }

    this.screenRoot.classList.add('is-active');
    if (state !== GAME_STATES.MENU || topOverlay) {
      this.mainMenu.stopModels();
    }

    if (topOverlay === 'SETTINGS') {
      this.settingsMenu.render(this.screenRoot, {
        settings: this.settings,
        callsign: this.progress.callsign,
      });
      return;
    }

    if (topOverlay === 'HOW_TO_PLAY') {
      this.tutorialUI.renderHowToPlay(this.screenRoot);
      return;
    }

    if (topOverlay === 'CREDITS') {
      this.tutorialUI.renderCredits(this.screenRoot, payload.leaderboard || []);
      return;
    }

    if (state === GAME_STATES.MENU) {
      this.tutorialUI.hideLiveHint();
      this.mainMenu.render(this.screenRoot, {
        unlockedLevel: this.progress.unlockedLevel,
        totalScore: this.progress.totalScore,
        onlineStatus: Boolean(this.socketService?.connected),
        callsign: this.progress.callsign,
      });
    } else if (state === GAME_STATES.LEVEL_SELECT) {
      this.levelSelection.render(this.screenRoot, this.progress);
    } else if (state === GAME_STATES.PAUSED) {
      this.pauseMenu.render(this.screenRoot, this.game.activeLevelDef, this.game.getSnapshot());
    } else if (state === GAME_STATES.LEVEL_COMPLETE || state === GAME_STATES.GAME_COMPLETE) {
      this.victoryScreen.render(this.screenRoot, payload);
    } else if (state === GAME_STATES.GAME_OVER) {
      this.gameOverScreen.render(this.screenRoot, payload);
    }
  }

  _handleGlobalKey(event) {
    if (this.introOverlay && !this.introOverlay.classList.contains('is-hidden')) {
      if (event.key === 'Enter' || event.key === 'Escape' || event.key === ' ') {
        event.preventDefault();
        this.finishIntro?.();
      }
      return;
    }

    if (event.key === 'Escape' || event.key === 'p' || event.key === 'P') {
      if (this.gameState.screenStack.length > 0) {
        this.gameState.popOverlay();
        this._renderScreen();
        return;
      }
      if (this.gameState.isPlaying()) {
        this.pauseGame();
        return;
      }
      if (this.gameState.is(GAME_STATES.PAUSED)) {
        this.resumeGame();
        return;
      }
    }

    if (!this.gameState.isPlaying()) return;

    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      event.preventDefault();
      this.game.nudgeSelectedBead(-1);
    } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      event.preventDefault();
      this.game.nudgeSelectedBead(1);
    } else if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') {
      event.preventDefault();
      this.game.cycleSelectedBead(-1);
    } else if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') {
      event.preventDefault();
      this.game.cycleSelectedBead(1);
    } else if (event.key === 'Tab') {
      event.preventDefault();
      this.game.cycleSelectedBead(event.shiftKey ? -1 : 1);
    } else if (event.key === 'r' || event.key === 'R') {
      this.startLevel(this.gameState.activeLevelId);
    } else if (event.key === 'h' || event.key === 'H') {
      const hint = this.game.getHintText();
      if (hint) this.showToast(hint, 'info');
    } else if (event.key === 'm' || event.key === 'M') {
      this.toggleMute();
    }
  }

  toggleMute() {
    this.settings = { ...this.settings, muted: !this.settings.muted };
    this.storage.saveSettings(this.settings);
    this.audioManager?.applySettings(this.settings);
    this.eventBus.emit(EVENTS.SETTINGS_CHANGED, this.settings);
    this.showToast(this.settings.muted ? 'Audio muted.' : 'Audio restored.', 'info');
  }

  showToast(message, tone = 'info') {
    if (!this.toastRegion) return;
    const pill = createEl('div', {
      className: `toast-pill is-${tone}`,
      text: message,
    });
    this.toastRegion.appendChild(pill);
    setTimeout(() => pill.remove(), 3200);
  }
}

if (typeof document !== 'undefined' && document.getElementById('game-canvas')) {
  const app = new ConduitAbacusApp();
  window.__CONDUIT_APP__ = app;
  app.start();
}
