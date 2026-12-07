import { EVENTS, GAME_STATES } from '../utils/constants.js';

export class GameState {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.current = GAME_STATES.MENU;
    this.previous = null;
    this.screenStack = [];
    this.activeLevelId = 1;
  }

  setState(nextState, meta = {}) {
    if (this.current === nextState && !meta.force) return;
    this.previous = this.current;
    this.current = nextState;
    this.eventBus.emit(EVENTS.STATE_CHANGED, {
      state: nextState,
      previous: this.previous,
      meta,
    });
  }

  is(state) {
    return this.current === state;
  }

  isPlaying() {
    return this.current === GAME_STATES.PLAYING || this.current === GAME_STATES.TUTORIAL;
  }

  pushOverlay(overlayName) {
    this.screenStack.push(overlayName);
  }

  popOverlay() {
    return this.screenStack.pop() || null;
  }

  clearOverlays() {
    this.screenStack.length = 0;
  }
}
