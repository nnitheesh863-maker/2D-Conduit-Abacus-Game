import { Router } from 'express';
import { optionalAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { createSessionSchema, sessionIdParamSchema } from '../validators/sessionValidator.js';

export function createSessionRoutes(controller) {
  const router = Router();
  router.post(
    '/',
    optionalAuth,
    validateRequest(createSessionSchema, 'body'),
    controller.createSession
  );
  router.get('/:id', validateRequest(sessionIdParamSchema, 'params'), controller.getSession);
  return router;
}
