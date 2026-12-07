import http from 'node:http';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase, isDbConnected } from './config/database.js';
import { env } from './config/environment.js';
import { GameSession } from './models/GameSession.js';
import { Leaderboard } from './models/Leaderboard.js';
import { Player } from './models/Player.js';
import { PlayerProgress } from './models/PlayerProgress.js';
import { attachSocketServer } from './sockets/socketServer.js';
import { logger } from './utils/logger.js';

const models = {
  Player,
  PlayerProgress,
  GameSession,
  Leaderboard,
  isDbConnected,
};

await connectDatabase();

const app = createApp({
  models,
  getDbStatus: () => (isDbConnected() ? 'connected' : 'memory-fallback'),
});
const server = http.createServer(app);

let ioInstance = null;
if (env.socketEnabled) {
  const { io } = attachSocketServer(server);
  ioInstance = io;
}

server.listen(env.port, () => {
  logger.info('Conduit Abacus server listening', {
    port: env.port,
    env: env.nodeEnv,
    database: isDbConnected() ? 'connected' : 'memory-fallback',
    socketEnabled: env.socketEnabled,
  });
});

const shutdown = async (signal) => {
  logger.info(`Received ${signal}, shutting down gracefully`);
  ioInstance?.close();
  await disconnectDatabase();
  server.close(() => process.exit(0));
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
