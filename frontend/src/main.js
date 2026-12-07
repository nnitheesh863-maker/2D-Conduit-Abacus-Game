import { EventBus } from './core/EventBus.js';
import { GameState } from './core/GameState.js';
import { StorageService } from './services/StorageService.js';

export function bootstrapCore() {
  const eventBus = new EventBus();
  const gameState = new GameState(eventBus);
  const storage = new StorageService();
  return { eventBus, gameState, storage };
}

if (typeof document !== 'undefined') {
  window.__CONDUIT_CORE__ = bootstrapCore();
}
