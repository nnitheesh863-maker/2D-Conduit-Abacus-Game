import { SURGE_PHASE } from '../utils/constants.js';

export class ElectricalSurge {
  constructor({
    id,
    conduitIndex,
    startCol,
    endCol,
    warningDuration = 2.4,
    activeDuration = 1.5,
    cooldownDuration = 5.0,
    initialDelay = 3.0,
  }) {
    this.id = id;
    this.conduitIndex = conduitIndex;
    this.startCol = startCol;
    this.endCol = endCol;
    this.warningDuration = warningDuration;
    this.activeDuration = activeDuration;
    this.cooldownDuration = cooldownDuration;
    this.phase = SURGE_PHASE.IDLE;
    this.phaseRemaining = initialDelay;
    this.hasStruckThisPulse = false;
  }

  update(dt, beads) {
    const outcome = {
      enteredWarning: false,
      enteredActive: false,
      hitBeads: [],
    };

    this.phaseRemaining -= dt;

    if (this.phase === SURGE_PHASE.IDLE) {
      if (this.phaseRemaining <= 0) {
        this.phase = SURGE_PHASE.WARNING;
        this.phaseRemaining = this.warningDuration;
        outcome.enteredWarning = true;
      }
      return outcome;
    }

    if (this.phase === SURGE_PHASE.WARNING) {
      if (this.phaseRemaining <= 0) {
        this.phase = SURGE_PHASE.ACTIVE;
        this.phaseRemaining = this.activeDuration;
        this.hasStruckThisPulse = false;
        outcome.enteredActive = true;
      }
      return outcome;
    }

    if (this.phase === SURGE_PHASE.ACTIVE) {
      if (!this.hasStruckThisPulse) {
        // Strike once after brief grace window (0.2s) so players have full reaction clarity
        if (this.phaseRemaining <= this.activeDuration - 0.15) {
          this.hasStruckThisPulse = true;
          for (const bead of beads) {
            if (bead.conduitIndex !== this.conduitIndex) continue;
            if (bead.isStabilized) continue; // Stabilized bridge beads resist surges
            if (bead.colIndex >= this.startCol && bead.colIndex <= this.endCol) {
              outcome.hitBeads.push(bead);
            }
          }
        }
      }

      if (this.phaseRemaining <= 0) {
        this.phase = SURGE_PHASE.COOLDOWN;
        this.phaseRemaining = this.cooldownDuration;
      }
      return outcome;
    }

    if (this.phase === SURGE_PHASE.COOLDOWN) {
      if (this.phaseRemaining <= 0) {
        this.phase = SURGE_PHASE.WARNING;
        this.phaseRemaining = this.warningDuration;
        outcome.enteredWarning = true;
      }
    }

    return outcome;
  }
}
