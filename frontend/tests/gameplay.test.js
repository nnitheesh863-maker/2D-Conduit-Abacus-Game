import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EventBus } from '../src/core/EventBus.js';
import { GameState } from '../src/core/GameState.js';
import { AnimationManager } from '../src/engine/AnimationManager.js';
import { CollisionSystem } from '../src/engine/CollisionSystem.js';
import { ParticleSystem } from '../src/engine/ParticleSystem.js';
import { PhysicsEngine } from '../src/engine/PhysicsEngine.js';
import { StorageService } from '../src/services/StorageService.js';
import { AbacusSystem } from '../src/systems/AbacusSystem.js';
import { DifficultyManager } from '../src/systems/DifficultyManager.js';
import { LevelManager } from '../src/systems/LevelManager.js';
import { ObjectiveManager } from '../src/systems/ObjectiveManager.js';
import { PolaritySystem } from '../src/systems/PolaritySystem.js';
import { ScoreSystem } from '../src/systems/ScoreSystem.js';
import { GAME_STATES, SURGE_PHASE } from '../src/utils/constants.js';

function makeBoard(columnsCount, conduitsCount) {
  const slotXPositions = Array.from({ length: columnsCount }, (_, i) => 120 + i * 140);
  const conduitYPositions = Array.from({ length: conduitsCount }, (_, r) => 140 + r * 95);
  return {
    x: 40,
    y: 70,
    width: 820,
    height: 400,
    colSpacing: 140,
    rowSpacing: 95,
    slotXPositions,
    conduitYPositions,
    beadRadius: 26,
  };
}

const SOLUTIONS = {
  1: { 'l1-b1': 0, 'l1-b2': 1, 'l1-b3': 0, 'l1-b4': 2 },
  2: { 'l2-b1': 0, 'l2-b2': 2, 'l2-b3': 0, 'l2-b4': 3, 'l2-b5': 1, 'l2-b6': 3 },
  3: { 'l3-b1': 0, 'l3-b2': 2, 'l3-b3': 0, 'l3-b4': 2, 'l3-b5': 3, 'l3-b6': 1, 'l3-b7': 3 },
  4: {
    'l4-b1': 0, 'l4-b2': 2, 'l4-b3': 4,
    'l4-b4': 0, 'l4-b5': 1, 'l4-b6': 3,
    'l4-b7': 1, 'l4-b8': 2, 'l4-b9': 3,
  },
  5: {
    'l5-b1': 0, 'l5-b2': 2, 'l5-b3': 4,
    'l5-b4': 0, 'l5-b5': 1, 'l5-b6': 3,
    'l5-b7': 1, 'l5-b8': 2, 'l5-b9': 3, 'l5-b10': 4,
    'l5-b11': 0, 'l5-b12': 2, 'l5-b13': 4,
  },
  6: {
    'l6-b1': 0, 'l6-b2': 2, 'l6-b3': 4,
    'l6-b4': 0, 'l6-b5': 2, 'l6-b6': 3,
    'l6-b7': 1, 'l6-b8': 2, 'l6-b9': 4,
    'l6-b10': 1, 'l6-b11': 3, 'l6-b12': 4,
  },
};

describe('Conduit Abacus Core Gameplay & Physics', () => {
  const eventBus = new EventBus();
  const collisionSystem = new CollisionSystem();
  const physicsEngine = new PhysicsEngine(collisionSystem);
  const abacusSystem = new AbacusSystem(eventBus);
  const polaritySystem = new PolaritySystem(eventBus);
  const scoreSystem = new ScoreSystem();
  const objectiveManager = new ObjectiveManager(eventBus);
  const levelManager = new LevelManager(new DifficultyManager());

  it('verifies all 6 levels start unsolved and solve cleanly within physics & barrier rules', () => {
    for (let levelId = 1; levelId <= 6; levelId++) {
      const def = levelManager.getLevelDefinition(levelId);
      const board = makeBoard(def.columns.length, def.conduitsCount);
      const { conduits, columns, beads, bridges, obstacles } = levelManager.buildEntities(def, board);

      const initialAbacus = abacusSystem.evaluate(columns, beads, { silent: true });
      const initialPolarity = polaritySystem.evaluate(bridges, beads, conduits, { silent: true });
      assert.equal(
        initialAbacus.allSatisfied && initialPolarity.allStable,
        false,
        `Level ${levelId} must not start already solved`
      );

      const sol = SOLUTIONS[levelId];
      for (const bead of beads) {
        const targetCol = sol[bead.id];
        assert.notEqual(targetCol, undefined, `Missing solution slot for ${bead.id}`);
        // Check static barrier constraint: bead cannot cross any barrier on its conduit
        for (const obs of obstacles) {
          if (obs.type !== 'barrier' || obs.conduitIndex !== bead.conduitIndex) continue;
          const startedLeft = bead.colIndex <= obs.afterCol;
          const endsLeft = targetCol <= obs.afterCol;
          assert.equal(
            startedLeft,
            endsLeft,
            `Solution for ${bead.id} must not cross insulator barrier`
          );
        }
        bead.colIndex = targetCol;
        bead.x = conduits[bead.conduitIndex].slotXPositions[targetCol];
        bead.targetX = bead.x;
      }

      const solvedAbacus = abacusSystem.evaluate(columns, beads, { silent: true });
      const solvedPolarity = polaritySystem.evaluate(bridges, beads, conduits, { silent: true });
      const obj = objectiveManager.evaluate({ columns, bridges });

      assert.equal(solvedAbacus.allSatisfied, true, `Level ${levelId} columns failed to balance`);
      assert.equal(solvedPolarity.allStable, true, `Level ${levelId} bridges failed to stabilize`);
      assert.equal(obj.allComplete, true);

      const scoreRes = scoreSystem.calculate({
        levelDef: def,
        timeRemaining: def.timeLimit * 0.6,
        elapsedSeconds: def.timeLimit * 0.4,
        moves: def.parMoves,
        energy: 90,
      });
      assert.equal(scoreRes.stars, 3);
      assert.ok(scoreRes.score > 500);
    }
  });

  it('prevents beads from passing through neighbors or insulator barriers', () => {
    const def = levelManager.getLevelDefinition(4);
    const board = makeBoard(def.columns.length, def.conduitsCount);
    const { conduits, beads, obstacles } = levelManager.buildEntities(def, board);

    // Bead l4-b1 is at col 1 on conduit 0, and barrier is afterCol 1
    const b1 = beads.find((b) => b.id === 'l4-b1');
    const canCrossBarrier = physicsEngine.canOccupySlot(b1, 2, {
      conduit: conduits[0],
      beads,
      obstacles,
    });
    assert.equal(canCrossBarrier, false);

    // Bead l4-b7 is at col 0 on conduit 2, l4-b8 is at col 1 -> b7 cannot jump over b8 to col 2
    const b7 = beads.find((b) => b.id === 'l4-b7');
    const canJumpBead = physicsEngine.canOccupySlot(b7, 2, {
      conduit: conduits[2],
      beads,
      obstacles,
    });
    assert.equal(canJumpBead, false);

    // Drag clamping keeps bead within permitted X bounds
    physicsEngine.moveDraggedBead(b1, 9999, {
      conduit: conduits[0],
      beads,
      obstacles,
    });
    assert.ok(b1.x < conduits[0].slotXPositions[2]);
  });

  it('rejects same-polarity pairs on bridge sockets', () => {
    const def = levelManager.getLevelDefinition(1);
    const board = makeBoard(def.columns.length, def.conduitsCount);
    const { conduits, beads, bridges } = levelManager.buildEntities(def, board);

    // Place l1-b2 (-3) on C0R0 and l1-b3 (-1) on C0R1 -> both negative!
    const b1 = beads.find((b) => b.id === 'l1-b1');
    const b2 = beads.find((b) => b.id === 'l1-b2');
    b1.colIndex = 2;
    b2.colIndex = 0;

    const result = polaritySystem.evaluate(bridges, beads, conduits, { silent: true });
    assert.equal(result.allStable, false);
    assert.equal(bridges[0].isMismatch, true);
  });

  it('runs ElectricalSurge through WARNING before ACTIVE and spares stabilized beads', () => {
    const def = levelManager.getLevelDefinition(2);
    const board = makeBoard(def.columns.length, def.conduitsCount);
    const { beads, surges } = levelManager.buildEntities(def, board);
    const surge = surges[0];

    assert.equal(surge.phase, SURGE_PHASE.IDLE);
    // Advance past initialDelay
    const wOut = surge.update(surge.phaseRemaining + 0.05, beads);
    assert.equal(wOut.enteredWarning, true);
    assert.equal(surge.phase, SURGE_PHASE.WARNING);

    // Advance past warningDuration
    const aOut = surge.update(surge.phaseRemaining + 0.05, beads);
    assert.equal(aOut.enteredActive, true);
    assert.equal(surge.phase, SURGE_PHASE.ACTIVE);

    // Place an unstabilized bead inside surge zone (conduit 1, col 2)
    const b4 = beads.find((b) => b.id === 'l2-b4');
    b4.colIndex = 2;
    b4.isStabilized = false;
    const hitOut = surge.update(0.25, beads);
    assert.equal(hitOut.hitBeads.length, 1);

    // Stabilized bead resists surge
    surge.hasStruckThisPulse = false;
    b4.isStabilized = true;
    const safeOut = surge.update(0.25, beads);
    assert.equal(safeOut.hitBeads.length, 0);
  });

  it('tracks all required GameState transitions and overlays', () => {
    const bus = new EventBus();
    const gs = new GameState(bus);
    assert.equal(gs.current, GAME_STATES.MENU);
    gs.setState(GAME_STATES.LEVEL_SELECT);
    gs.setState(GAME_STATES.TUTORIAL);
    assert.equal(gs.isPlaying(), true);
    gs.setState(GAME_STATES.PAUSED);
    assert.equal(gs.isPlaying(), false);
    gs.setState(GAME_STATES.LEVEL_COMPLETE);
    gs.setState(GAME_STATES.GAME_OVER);
    gs.setState(GAME_STATES.GAME_COMPLETE);
    assert.equal(gs.current, GAME_STATES.GAME_COMPLETE);
  });

  it('provides score breakdown and tween completion in ScoreSystem & AnimationManager', () => {
    const def = levelManager.getLevelDefinition(3);
    const res = scoreSystem.calculate({
      levelDef: def,
      timeRemaining: 80,
      elapsedSeconds: 55,
      moves: def.parMoves + 2,
      energy: 92,
    });
    assert.equal(res.breakdown.base, 1500);
    assert.equal(res.breakdown.timeBonus, 960);
    assert.equal(res.breakdown.energyBonus, 552);
    assert.equal(res.breakdown.movePenalty, 40);

    let completed = false;
    let lastVal = 0;
    const anim = new AnimationManager();
    anim.add({
      duration: 0.2,
      onUpdate: (v) => {
        lastVal = v;
      },
      onComplete: () => {
        completed = true;
      },
    });
    anim.update(0.25);
    assert.equal(completed, true);
    assert.equal(lastVal, 1);

    const storage = new StorageService();
    const fallback = storage.loadProgress();
    assert.equal(fallback.unlockedLevel, 1);
  });

  it('solves every sector 1..6 step-by-step using targetCol arrow solver and animates shockwave rings', () => {
    for (let levelId = 1; levelId <= 6; levelId++) {
      const def = levelManager.getLevelDefinition(levelId);
      const board = makeBoard(def.columns.length, def.conduitsCount);
      const { conduits, columns, beads, bridges, obstacles } = levelManager.buildEntities(def, board);

      let guard = 0;
      while (guard < 40) {
        const nextBead = beads.find((b) => b.colIndex !== b.targetCol);
        if (!nextBead) break;

        // Find any bead currently able to advance toward its targetCol (mirrors getNextBestMoveGuide)
        let moved = false;
        for (const b of beads) {
          if (b.colIndex === b.targetCol) continue;
          const conduit = conduits[b.conduitIndex];
          if (physicsEngine.canOccupySlot(b, b.targetCol, { conduit, beads, obstacles })) {
            b.colIndex = b.targetCol;
            b.x = conduit.slotXPositions[b.targetCol];
            moved = true;
            break;
          }
          const stepCol = b.colIndex + (b.targetCol > b.colIndex ? 1 : -1);
          if (physicsEngine.canOccupySlot(b, stepCol, { conduit, beads, obstacles })) {
            b.colIndex = stepCol;
            b.x = conduit.slotXPositions[stepCol];
            moved = true;
            break;
          }
        }
        assert.equal(moved, true, `Solver stalled on Level ${levelId}`);
        guard += 1;
      }

      const ab = abacusSystem.evaluate(columns, beads, { silent: true });
      const pol = polaritySystem.evaluate(bridges, beads, conduits, { silent: true });
      assert.equal(ab.allSatisfied, true, `Level ${levelId} columns not solved by arrow guide`);
      assert.equal(pol.allStable, true, `Level ${levelId} bridges not solved by arrow guide`);
    }

    const ps = new ParticleSystem();
    ps.spawnRing(100, 100, '#00E5FF', 60, 0.4);
    assert.equal(ps.rings[0].active, true);
    ps.update(0.2);
    assert.ok(ps.rings[0].radius > 10);
    ps.update(0.3);
    assert.equal(ps.rings[0].active, false);
  });
});
