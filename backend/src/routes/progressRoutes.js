import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  playerProgressParamSchema,
  submitProgressSchema,
  updateProgressSchema,
} from '../validators/progressValidator.js';

export function createProgressRoutes(controller) {
  const router = Router();
  router.get(
    '/:playerId',
    validateRequest(playerProgressParamSchema, 'params'),
    controller.getProgress
  );
  router.post(
    '/',
    requireAuth,
    validateRequest(submitProgressSchema, 'body'),
    controller.submitProgress
  );
  router.put(
    '/:playerId',
    requireAuth,
    validateRequest(playerProgressParamSchema, 'params'),
    validateRequest(updateProgressSchema, 'body'),
    controller.updateProgress
  );
  return router;
}
