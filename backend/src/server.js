import http from 'node:http';
import { createApp } from './app.js';
import { env } from './config/environment.js';
import { attachSocketServer } from './sockets/socketServer.js';
import { logger } from './utils/logger.js';

const app = createApp();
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
    socketEnabled: env.socketEnabled,
  });
});

const shutdown = (signal) => {
  logger.info(`Received ${signal}, shutting down gracefully`);
  ioInstance?.close();
  server.close(() => process.exit(0));
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
