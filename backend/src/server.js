import http from 'node:http';
import { createApp } from './app.js';
import { env } from './config/environment.js';
import { logger } from './utils/logger.js';

const app = createApp();
const server = http.createServer(app);

server.listen(env.port, () => {
  logger.info('Conduit Abacus server listening', {
    port: env.port,
    env: env.nodeEnv,
  });
});

const shutdown = (signal) => {
  logger.info(`Received ${signal}, shutting down gracefully`);
  server.close(() => process.exit(0));
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
