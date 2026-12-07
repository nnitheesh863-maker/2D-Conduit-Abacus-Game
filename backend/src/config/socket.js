import { env } from './environment.js';

export const socketConfig = {
  cors: {
    origin(origin, callback) {
      if (!origin || env.allowedOrigins.includes(origin) || !env.isProduction) {
        return callback(null, true);
      }
      return callback(new Error('Socket origin not allowed'));
    },
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingTimeout: 20000,
  pingInterval: 25000,
};
