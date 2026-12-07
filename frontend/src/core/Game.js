import { GAME_CONFIG } from '../config/gameConfig.js';
import { EVENTS, GAME_STATES } from '../utils/constants.js';
import { clamp } from '../utils/math.js';

export class Game {
  constructor(deps) {
    this.eventBus = deps.eventBus;
    this.gameState = deps.gameState;
    this.renderer = deps.renderer;
    this.backgroundRenderer = deps.backgroundRenderer;
    this.camera = deps.camera;
    this.animationManager = deps.animationManager;
    this.physicsEngine = deps.physicsEngine;
    this.particleSystem = deps.particleSystem;
    this.abacusSystem = deps.abacusSystem;
    this.polaritySystem = deps.polaritySystem;
    this.scoreSystem = deps.scoreSystem;
    this.objectiveManager = deps.objectiveManager;
    this.levelManager = deps.levelManager;
    this.difficultyManager = deps.difficultyManager;
    this.audioManager = deps.audioManager;
    this.storage = deps.storage;

    this.board = null;
    this.conduits = [];
    this.columns = [];
    this.beads = [];
    this.bridges = [];
    this.surges = [];
    this.obstacles = [];

    this.activeLevelDef = null;
    this.selectedBeadId = null;
    this.hoveredBeadId = null;
    this.draggedBead = null;
    this.dragOffsetX = 0;
    this.dragStartCol = -1;

    this.timeRemaining = 0;
    this.elapsedSeconds = 0;
    this.energy = 100;
    this.maxEnergy = 100;
    this.moves = 0;
    this.reactorLit = 0;
    this.pointerOffset = { x: 0, y: 0 };
    this.reducedMotion = false;
    this.levelFinished = false;
    this.tutorialStep = 0;
    this.hintGuideTimer = 0;
  }

  computeBoardLayout(width, height, numColumns, numConduits) {
    const topPad = Math.max(88, height * 0.14);
    const botPad = Math.max(80, height * 0.13);
    const sidePad = Math.max(20, width * 0.05);

    const boardW = Math.min(960, width - sidePad * 2);
    const boardH = Math.min(480, Math.max(240, height - topPad - botPad));
    const boardX = (width - boardW) * 0.5;
    const boardY = topPad + (height - topPad - botPad - boardH) * 0.5;

    const innerPadX = Math.max(52, boardW * 0.09);
    const colSpan = boardW - innerPadX * 2;
    const colSpacing = numColumns > 1 ? colSpan / (numColumns - 1) : colSpan;
    const slotXPositions = Array.from({ length: numColumns }, (_, i) =>
      numColumns > 1 ? boardX + innerPadX + i * colSpacing : boardX + boardW * 0.5
    );

    const innerTop = boardY + 66;
    const innerBot = boardY + boardH - 66;
    const rowSpacing = numConduits > 1 ? (innerBot - innerTop) / (numConduits - 1) : 0;
    const conduitYPositions = Array.from({ length: numConduits }, (_, r) =>
      numConduits > 1 ? innerTop + r * rowSpacing : (innerTop + innerBot) * 0.5
    );

    const beadRadius = clamp(
      Math.min(colSpacing * 0.25, (rowSpacing || 90) * 0.34),
      16,
      width < 640 ? GAME_CONFIG.PHYSICS.BEAD_RADIUS_MOBILE : GAME_CONFIG.PHYSICS.BEAD_RADIUS_DESKTOP
    );

    return {
      x: boardX,
      y: boardY,
      width: boardW,
      height: boardH,
      colSpacing,
      rowSpacing,
      slotXPositions,
      conduitYPositions,
      beadRadius,
    };
  }

  resize() {
    const dims = this.renderer.resize();
    if (!this.activeLevelDef) return;
    this.board = this.computeBoardLayout(
      dims.width,
      dims.height,
      this.activeLevelDef.columns.length,
      this.activeLevelDef.conduitsCount
    );
    this._syncEntitiesToLayout();
  }

  _syncEntitiesToLayout() {
    if (!this.board) return;
    for (const conduit of this.conduits) {
      conduit.syncLayout(this.board);
    }
    for (const col of this.columns) {
      col.x = this.board.slotXPositions[col.index];
    }
    for (const bead of this.beads) {
      const conduit = this.conduits[bead.conduitIndex];
      bead.radius = this.board.beadRadius;
      bead.y = conduit.y;
      const slotX = conduit.slotXPositions[bead.colIndex];
      if (!bead.isDragging) {
        bead.x = slotX;
        bead.targetX = slotX;
        bead.vx = 0;
      } else {
        bead.x = clamp(bead.x, conduit.minX, conduit.maxX);
        bead.targetX = bead.x;
      }
    }
    for (const obs of this.obstacles) {
      obs.syncLayout(this.conduits, this.board);
    }
  }

  loadLevel(levelId) {
    const def = this.levelManager.getLevelDefinition(levelId);
    this.activeLevelDef = def;
    this.levelFinished = false;
    this.selectedBeadId = null;
    this.hoveredBeadId = null;
    this.draggedBead = null;
    this.moves = 0;
    this.elapsedSeconds = 0;
    this.timeRemaining = def.timeLimit;
    this.maxEnergy = def.maxEnergy;
    this.energy = def.maxEnergy;
    this.reactorLit = 0;
    this.tutorialStep = 0;

    const dims = this.renderer.resize();
    this.board = this.computeBoardLayout(dims.width, dims.height, def.columns.length, def.conduitsCount);

    const built = this.levelManager.buildEntities(def, this.board);
    this.conduits = built.conduits;
    this.columns = built.columns;
    this.beads = built.beads;
    this.bridges = built.bridges;
    this.surges = built.surges;
    this.obstacles = built.obstacles;

    if (this.beads.length > 0) {
      this.selectedBeadId = this.beads[0].id;
    }

    this.particleSystem?.clear();
    this.animationManager?.clear();
    this.recalculateBoardState({ silent: true });

    const targetState = levelId === 1 ? GAME_STATES.TUTORIAL : GAME_STATES.PLAYING;
    this.gameState.activeLevelId = levelId;
    this.gameState.setState(targetState, { levelId, force: true });
    this.eventBus.emit(EVENTS.LEVEL_LOADED, this.getSnapshot());
  }

  recalculateBoardState({ silent = false } = {}) {
    if (!this.activeLevelDef) return;

    const abacusResult = this.abacusSystem?.evaluate(this.columns, this.beads, { silent });
    const polarityResult = this.polaritySystem?.evaluate(this.bridges, this.beads, this.conduits, { silent });

    const totalCols = this.columns.length;
    const colsDone = abacusResult ? abacusResult.satisfiedCount : 0;
    const totalBridges = this.bridges.length;
    const bridgesDone = polarityResult ? polarityResult.stableCount : 0;

    this.reactorLit = (colsDone + bridgesDone) / Math.max(1, totalCols + totalBridges);

    const progress = this.objectiveManager?.evaluate({
      columns: this.columns,
      bridges: this.bridges,
      levelDef: this.activeLevelDef,
      tutorialStep: this.tutorialStep,
    });

    this.eventBus.emit(EVENTS.HUD_UPDATE, this.getSnapshot(progress));

    if (!this.levelFinished && colsDone === totalCols && bridgesDone === totalBridges && !this.draggedBead) {
      this._handleLevelVictory();
    }
  }

  _handleLevelVictory() {
    this.levelFinished = true;
    this.reactorLit = 1;
    const result = this.scoreSystem.calculate({
      levelDef: this.activeLevelDef,
      timeRemaining: this.timeRemaining,
      elapsedSeconds: this.elapsedSeconds,
      moves: this.moves,
      energy: this.energy,
    });

    this.audioManager?.playVictory();
    this.camera?.flash(GAME_CONFIG.COLORS.BRIDGE, 0.25);

    const finalState =
      this.activeLevelDef.id >= 5 ? GAME_STATES.GAME_COMPLETE : GAME_STATES.LEVEL_COMPLETE;
    this.gameState.setState(finalState);

    const boardState = this.beads.map((b) => ({
      id: b.id,
      conduitIndex: b.conduitIndex,
      colIndex: b.colIndex,
    }));

    this.eventBus.emit(EVENTS.LEVEL_COMPLETED, {
      ...result,
      levelId: this.activeLevelDef.id,
      levelName: this.activeLevelDef.name,
      boardState,
    });
  }

  _triggerGameOver(reason) {
    if (this.levelFinished) return;
    this.levelFinished = true;
    this.audioManager?.playFailure();
    this.camera?.shake(10);
    this.camera?.flash(GAME_CONFIG.COLORS.MAGENTA, 0.32);
    this.gameState.setState(GAME_STATES.GAME_OVER);
    this.eventBus.emit(EVENTS.GAME_OVER, {
      levelId: this.activeLevelDef.id,
      reason,
      columnsSolved: this.columns.filter((c) => c.isSatisfied).length,
      totalColumns: this.columns.length,
      bridgesFormed: this.bridges.filter((b) => b.isStable).length,
      totalBridges: this.bridges.length,
    });
  }

  update(dt, time) {
    const stageEl = this.renderer.canvas.parentElement;
    if (stageEl) {
      stageEl.classList.toggle('is-interactive', this.gameState.isPlaying());
      stageEl.classList.toggle('is-dragging', Boolean(this.draggedBead));
    }

    this.backgroundRenderer?.update(dt, this.reducedMotion);
    this.camera?.update(dt, this.reducedMotion);
    this.animationManager?.update(dt);
    this.particleSystem?.update(dt);
    if (this.hintGuideTimer > 0) {
      this.hintGuideTimer = Math.max(0, this.hintGuideTimer - dt);
    }

    if (!this.gameState.isPlaying() || !this.activeLevelDef || this.levelFinished) {
      return;
    }

    this.elapsedSeconds += dt;
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (this.timeRemaining <= 0) {
      this._triggerGameOver('Countdown expired before the electrical ledger stabilized.');
      return;
    }

    this.physicsEngine?.update(dt, {
      beads: this.beads,
      conduits: this.conduits,
      obstacles: this.obstacles,
      draggedBead: this.draggedBead,
    });

    for (const obs of this.obstacles) {
      obs.update(dt, this.conduits, this.board);
    }

    for (const surge of this.surges) {
      const outcome = surge.update(dt, this.beads, this.conduits);
      if (outcome.enteredWarning) {
        this.audioManager?.playSurgeWarning();
        this.eventBus.emit(EVENTS.SURGE_WARNING, { surge });
      }
      if (outcome.enteredActive) {
        this.audioManager?.playSurgeActivate();
        this.camera?.shake(5);
        this.eventBus.emit(EVENTS.SURGE_ACTIVE, { surge });
      }
      if (outcome.hitBeads.length > 0) {
        this._applySurgeDamage(outcome.hitBeads);
      }
    }

    // Check moving obstacle collisions
    for (const obs of this.obstacles) {
      if (obs.type !== 'mover') continue;
      if (obs.cooldown > 0) continue;
      for (const bead of this.beads) {
        if (bead.conduitIndex !== obs.conduitIndex) continue;
        const dx = Math.abs(bead.x - obs.x);
        if (dx < bead.radius + (obs.radius || 16) * 0.8) {
          obs.cooldown = 1.4;
          this._applyEnergyDrain(6, 'Arc damper interference drained 6% energy.');
          const pushDir = bead.x >= obs.x ? 1 : -1;
          bead.vx += pushDir * 240;
          this.particleSystem?.burst(bead.x, bead.y, GAME_CONFIG.COLORS.MAGENTA, 14);
        }
      }
    }

    this.eventBus.emit(EVENTS.HUD_UPDATE, this.getSnapshot());
  }

  _applySurgeDamage(hitBeads) {
    this._applyEnergyDrain(8, 'High-voltage surge touched an active bead (-8% energy).');
    for (const bead of hitBeads) {
      this.particleSystem?.burst(bead.x, bead.y, GAME_CONFIG.COLORS.MAGENTA, 18);
    }
  }

  _applyEnergyDrain(amount, reasonText) {
    this.energy = Math.max(0, this.energy - amount);
    this.camera?.shake(8);
    this.camera?.flash(GAME_CONFIG.COLORS.MAGENTA, 0.24);
    this.eventBus.emit(EVENTS.TOAST, { message: reasonText, tone: 'danger' });
    if (this.energy <= 0) {
      this._triggerGameOver('Substation capacitor energy reached 0%.');
    }
  }

  render(time) {
    const def = this.activeLevelDef;
    const isMenu = this.gameState.is(GAME_STATES.MENU);
    let environmentTheme = 'lab';
    if (isMenu || def?.id === 5) {
      environmentTheme = 'vortex';
    } else if (def && (def.environmentTheme === 'gear' || def.id === 4 || def.id === 6)) {
      environmentTheme = 'gear';
    }
    this.renderer.render(
      {
        showBoard: !isMenu,
        is3D: Boolean(def?.is3D),
        environmentTheme,
        board: this.board,
        conduits: this.conduits,
        columns: this.columns,
        beads: this.beads,
        bridges: this.bridges,
        surges: this.surges,
        obstacles: this.obstacles,
        selectedBeadId: this.selectedBeadId,
        hoveredBeadId: this.hoveredBeadId,
        pointerOffset: this.pointerOffset,
        reactorLit: this.reactorLit,
        particles: this.particleSystem?.particles || [],
        rings: this.particleSystem?.rings || [],
        tutorialGuide: this.getTutorialGuide(),
        reducedMotion: this.reducedMotion,
      },
      time
    );
  }

  onPointerDown(pt, event = null) {
    if (!this.gameState.isPlaying() || this.levelFinished) return;
    const isTouch = event?.pointerType === 'touch';
    const hit = this._findBeadAt(pt, isTouch ? 1.55 : 1.25);
    if (!hit) return;

    this.selectedBeadId = hit.id;
    this.draggedBead = hit;
    this.dragStartCol = hit.colIndex;
    hit.isDragging = true;
    this.dragOffsetX = pt.x - hit.x;
    this.audioManager?.playSlide();
  }

  onPointerMove(pt) {
    if (!this.draggedBead || !this.gameState.isPlaying()) return;
    const prevX = this.draggedBead.x;
    const conduit = this.conduits[this.draggedBead.conduitIndex];
    const desiredX = pt.x - this.dragOffsetX;
    this.physicsEngine?.moveDraggedBead(this.draggedBead, desiredX, {
      conduit,
      beads: this.beads,
      obstacles: this.obstacles,
    });
    if (!this.reducedMotion && Math.abs(this.draggedBead.x - prevX) > 3) {
      this.particleSystem?.trail(
        this.draggedBead.x,
        this.draggedBead.y,
        this.draggedBead.polarity === 'positive'
          ? GAME_CONFIG.COLORS.POSITIVE
          : GAME_CONFIG.COLORS.NEGATIVE
      );
    }
  }

  onPointerHover(pt) {
    const w = this.renderer.width || 1280;
    const h = this.renderer.height || 720;
    this.pointerOffset = {
      x: (pt.x / w - 0.5) * 2,
      y: (pt.y / h - 0.5) * 2,
    };
    this.camera?.setPointerTilt(this.pointerOffset.x, this.pointerOffset.y);
    if (!this.gameState.isPlaying()) {
      this.hoveredBeadId = null;
      return;
    }
    const hit = this._findBeadAt(pt);
    this.hoveredBeadId = hit ? hit.id : null;
  }

  onPointerUp() {
    if (!this.draggedBead) return;
    const bead = this.draggedBead;
    bead.isDragging = false;
    this.draggedBead = null;

    const conduit = this.conduits[bead.conduitIndex];
    const snappedCol = this.physicsEngine?.snapBeadToNearestOpenSlot(bead, {
      conduit,
      beads: this.beads,
      obstacles: this.obstacles,
    });

    if (snappedCol !== undefined && snappedCol !== this.dragStartCol) {
      this._recordValidMove(bead);
    } else {
      this.audioManager?.playSnap();
    }
    this.recalculateBoardState();
  }

  nudgeSelectedBead(direction) {
    if (!this.gameState.isPlaying() || this.levelFinished) return;
    const bead = this.beads.find((b) => b.id === this.selectedBeadId) || this.beads[0];
    if (!bead) return;
    const targetCol = bead.colIndex + direction;
    const conduit = this.conduits[bead.conduitIndex];
    if (!conduit || targetCol < 0 || targetCol >= conduit.slotXPositions.length) return;

    const canMove = this.physicsEngine?.canOccupySlot(bead, targetCol, {
      conduit,
      beads: this.beads,
      obstacles: this.obstacles,
    });
    if (!canMove) return;

    bead.colIndex = targetCol;
    bead.targetX = conduit.slotXPositions[targetCol];
    this._recordValidMove(bead);
    this.recalculateBoardState();
  }

  cycleSelectedBead(step = 1) {
    if (this.beads.length === 0) return;
    const idx = this.beads.findIndex((b) => b.id === this.selectedBeadId);
    const nextIdx = (idx + step + this.beads.length) % this.beads.length;
    this.selectedBeadId = this.beads[nextIdx].id;
  }

  _recordValidMove(bead) {
    this.moves += 1;
    bead.scale = 1.14;
    this.audioManager?.playSnap();
    this.particleSystem?.burst(bead.x, bead.y, GAME_CONFIG.COLORS.CYAN, 10);
    this.particleSystem?.spawnRing(bead.x, bead.y, GAME_CONFIG.COLORS.CYAN, 52, 0.36);
    if (this.activeLevelDef.moveEnergyCost > 0) {
      this.energy = Math.max(0, this.energy - this.activeLevelDef.moveEnergyCost);
      if (this.energy <= 0) {
        this._triggerGameOver('Move energy budget exhausted.');
      }
    }
    if (this.activeLevelDef.id === 1) {
      this.tutorialStep = Math.min(3, this.tutorialStep + 1);
    }
  }

  getHintText() {
    if (!this.activeLevelDef) return '';
    const unsolvedCol = this.columns.find((c) => !c.isSatisfied);
    const unstableBridge = this.bridges.find((b) => !b.isStable);
    if (unstableBridge) {
      return `Align opposite (+ and -) beads in Column 0${unstableBridge.colIndex + 1} to lock its polarity bridge.`;
    }
    if (unsolvedCol) {
      return `Adjust Column 0${unsolvedCol.index + 1} to reach Target ${unsolvedCol.targetSum} (currently ${unsolvedCol.currentSum}).`;
    }
    return 'All relays aligned — hold steady!';
  }

  triggerHintGuide(duration = 6) {
    this.hintGuideTimer = duration;
    const guide = this.getNextBestMoveGuide();
    return guide ? `${guide.label}` : this.getHintText();
  }

  getNextBestMoveGuide() {
    if (!this.activeLevelDef || this.levelFinished) return null;

    // First look for a bead that can reach its exact targetCol immediately without blockage
    for (let i = 0; i < this.beads.length; i++) {
      const bead = this.beads[i];
      if (bead.targetCol === null || bead.targetCol === undefined) continue;
      if (bead.colIndex === bead.targetCol) continue;
      const conduit = this.conduits[bead.conduitIndex];
      if (!conduit) continue;

      if (
        this.physicsEngine?.canOccupySlot(bead, bead.targetCol, {
          conduit,
          beads: this.beads,
          obstacles: this.obstacles,
        })
      ) {
        const dirWord = bead.targetCol < bead.colIndex ? 'LEFT ←' : 'RIGHT →';
        return {
          stepIndex: i,
          bead,
          targetCol: bead.targetCol,
          label: `SLIDE ${bead.signedLabel} ${dirWord} COL 0${bead.targetCol + 1}`,
        };
      }
    }

    // Fallback: partial step toward targetCol
    for (let i = 0; i < this.beads.length; i++) {
      const bead = this.beads[i];
      if (bead.targetCol === null || bead.targetCol === undefined) continue;
      if (bead.colIndex === bead.targetCol) continue;
      const conduit = this.conduits[bead.conduitIndex];
      if (!conduit) continue;
      const stepCol = bead.colIndex + (bead.targetCol > bead.colIndex ? 1 : -1);
      if (
        this.physicsEngine?.canOccupySlot(bead, stepCol, {
          conduit,
          beads: this.beads,
          obstacles: this.obstacles,
        })
      ) {
        const dirWord = stepCol < bead.colIndex ? 'LEFT ←' : 'RIGHT →';
        return {
          stepIndex: i,
          bead,
          targetCol: stepCol,
          label: `SLIDE ${bead.signedLabel} ${dirWord} COL 0${stepCol + 1}`,
        };
      }
    }

    return null;
  }

  getTutorialGuide() {
    if (!this.activeLevelDef || this.levelFinished) {
      return null;
    }
    if (this.activeLevelDef.id === 1 || this.hintGuideTimer > 0) {
      return this.getNextBestMoveGuide();
    }
    return null;
  }

  _findBeadAt(pt, hitMultiplier = 1.25) {
    for (let i = this.beads.length - 1; i >= 0; i--) {
      const b = this.beads[i];
      const dx = pt.x - b.x;
      const dy = pt.y - b.y;
      const hitR = b.radius * hitMultiplier;
      if (dx * dx + dy * dy <= hitR * hitR) return b;
    }
    return null;
  }

  getSnapshot(objectiveProgress = null) {
    const def = this.activeLevelDef;
    const colsSolved = this.columns.filter((c) => c.isSatisfied).length;
    const bridgesFormed = this.bridges.filter((b) => b.isStable).length;
    return {
      levelId: def?.id || 1,
      levelCode: def?.code || 'SECTOR 01',
      levelName: def?.name || 'First Spark',
      difficulty: def?.difficulty || 'Easy',
      is3D: Boolean(def?.is3D),
      timeRemaining: this.timeRemaining,
      elapsedSeconds: this.elapsedSeconds,
      energy: this.energy,
      maxEnergy: this.maxEnergy,
      moves: this.moves,
      columnsSolved: colsSolved,
      totalColumns: this.columns.length,
      bridgesFormed,
      totalBridges: this.bridges.length,
      objectiveProgress,
      tutorialHint:
        def?.id === 1
          ? def.tutorialHints?.[Math.min(this.tutorialStep, (def.tutorialHints?.length || 1) - 1)]
          : null,
    };
  }
}
