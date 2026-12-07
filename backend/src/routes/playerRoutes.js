import { Router } from 'express';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { createPlayerSchema, playerIdParamSchema } from '../validators/playerValidator.js';

export function createPlayerRoutes(controller) {
  const router = Router();
  router.post(
    '/',
    authLimiter,
    validateRequest(createPlayerSchema, 'body'),
    controller.createPlayer
  );
  router.get('/:id', validateRequest(playerIdParamSchema, 'params'), controller.getPlayer);
  return router;
}
