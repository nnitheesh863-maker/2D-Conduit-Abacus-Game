import { createApp } from '../src/app.js';
import { connectDatabase, isDbConnected } from '../src/config/database.js';
import { GameSession } from '../src/models/GameSession.js';
import { Leaderboard } from '../src/models/Leaderboard.js';
import { Player } from '../src/models/Player.js';
import { PlayerProgress } from '../src/models/PlayerProgress.js';

const models = {
  Player,
  PlayerProgress,
  GameSession,
  Leaderboard,
  isDbConnected,
};

let dbInitPromise = null;

const app = createApp({
  models,
  getDbStatus: () => (isDbConnected() ? 'connected' : 'memory-fallback'),
});

export default async function handler(req, res) {
  if (!dbInitPromise) {
    dbInitPromise = connectDatabase();
  }
  await dbInitPromise;
  return app(req, res);
}
