import { Router } from 'express';

export function createLeaderboardRoutes(controller) {
  const router = Router();
  router.get('/', controller.getLeaderboard);
  return router;
}
