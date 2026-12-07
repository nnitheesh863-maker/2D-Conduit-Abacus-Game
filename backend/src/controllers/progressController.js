import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export function createProgressController(progressService) {
  return {
    getProgress: asyncHandler(async (req, res) => {
      const progress = await progressService.getByPlayerId(req.params.playerId);
      res.status(200).json({ status: 'success', data: { progress } });
    }),

    submitProgress: asyncHandler(async (req, res) => {
      if (req.user.id !== req.body.playerId) {
        throw new ApiError(403, 'Cannot modify progress belonging to another operator.');
      }
      const result = await progressService.recordClear({
        ...req.body,
        callsign: req.user.callsign,
      });
      res.status(201).json({ status: 'success', data: result });
    }),

    updateProgress: asyncHandler(async (req, res) => {
      if (req.user.id !== req.params.playerId) {
        throw new ApiError(403, 'Cannot modify progress belonging to another operator.');
      }
      const result = await progressService.recordClear({
        ...req.body,
        playerId: req.params.playerId,
        callsign: req.user.callsign,
      });
      res.status(200).json({ status: 'success', data: result });
    }),
  };
}
