import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/environment.js';
import { createLeaderboardController } from './controllers/leaderboardController.js';
import { createPlayerController } from './controllers/playerController.js';
import { createProgressController } from './controllers/progressController.js';
import { createSessionController } from './controllers/sessionController.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { createLeaderboardRoutes } from './routes/leaderboardRoutes.js';
import { createPlayerRoutes } from './routes/playerRoutes.js';
import { createProgressRoutes } from './routes/progressRoutes.js';
import { createSessionRoutes } from './routes/sessionRoutes.js';
import { GameSessionService } from './services/gameSessionService.js';
import { LeaderboardService } from './services/leaderboardService.js';
import { PlayerService } from './services/playerService.js';
import { ProgressService } from './services/progressService.js';

export function createApp({ models = null, getDbStatus = () => 'memory-fallback' } = {}) {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.allowedOrigins.includes(origin) || !env.isProduction) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS policy'));
      },
      credentials: true,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));
  app.use('/api', apiLimiter);

  const playerService = new PlayerService(models);
  const leaderboardService = new LeaderboardService(models);
  const progressService = new ProgressService(models, leaderboardService);
  const sessionService = new GameSessionService(models);

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'conduit-abacus-api',
      database: getDbStatus(),
      socketEnabled: env.socketEnabled,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/players', createPlayerRoutes(createPlayerController(playerService)));
  app.use('/api/progress', createProgressRoutes(createProgressController(progressService)));
  app.use(
    '/api/leaderboard',
    createLeaderboardRoutes(createLeaderboardController(leaderboardService))
  );
  app.use('/api/sessions', createSessionRoutes(createSessionController(sessionService)));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
