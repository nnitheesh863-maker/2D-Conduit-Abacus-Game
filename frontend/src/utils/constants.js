export const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  TUTORIAL: 'TUTORIAL',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  GAME_COMPLETE: 'GAME_COMPLETE',
});

export const POLARITY = Object.freeze({
  POSITIVE: 'positive',
  NEGATIVE: 'negative',
});

export const SURGE_PHASE = Object.freeze({
  IDLE: 'IDLE',
  WARNING: 'WARNING',
  ACTIVE: 'ACTIVE',
  COOLDOWN: 'COOLDOWN',
});

export const EVENTS = Object.freeze({
  STATE_CHANGED: 'state:changed',
  LEVEL_LOADED: 'level:loaded',
  BOARD_UPDATED: 'board:updated',
  COLUMN_COMPLETED: 'column:completed',
  BRIDGE_FORMED: 'bridge:formed',
  BRIDGE_BROKEN: 'bridge:broken',
  BEAD_PICKED: 'bead:picked',
  BEAD_SNAPPED: 'bead:snapped',
  BEAD_MOVED: 'bead:moved',
  SURGE_WARNING: 'surge:warning',
  SURGE_ACTIVE: 'surge:active',
  SURGE_HIT: 'surge:hit',
  HUD_UPDATE: 'hud:update',
  SCORE_UPDATED: 'score:updated',
  ENERGY_CHANGED: 'energy:changed',
  OBJECTIVE_PROGRESS: 'objective:progress',
  LEVEL_COMPLETED: 'level:completed',
  GAME_OVER: 'game:over',
  GAME_COMPLETED: 'game:completed',
  TOAST: 'ui:toast',
  SETTINGS_CHANGED: 'settings:changed',
});
