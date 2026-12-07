import { env } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export function errorHandler(err, req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid identifier format.',
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      status: 'error',
      message: 'Duplicate resource conflict.',
    });
  }

  logger.error(err.message || 'Unhandled server error', {
    method: req.method,
    path: req.originalUrl,
    ...(env.isProduction ? {} : { stack: err.stack }),
  });

  return res.status(500).json({
    status: 'error',
    message: env.isProduction ? 'Internal server error' : err.message || 'Internal server error',
  });
}
