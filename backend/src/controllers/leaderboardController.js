import { asyncHandler } from '../utils/asyncHandler.js';

export function createLeaderboardController(leaderboardService) {
  return {
    getLeaderboard: asyncHandler(async (req, res) => {
      const entries = await leaderboardService.getTop(req.query.limit);
      res.status(200).json({ status: 'success', data: { leaderboard: entries } });
    }),
  };
}
