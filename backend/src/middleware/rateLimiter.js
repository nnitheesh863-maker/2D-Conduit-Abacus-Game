import rateLimit from 'express-rate-limit';
import { env } from '../config/environment.js';

export const apiLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many requests from this client. Please retry shortly.',
  },
});
