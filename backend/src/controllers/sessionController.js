import { asyncHandler } from '../utils/asyncHandler.js';

export function createSessionController(sessionService) {
  return {
    createSession: asyncHandler(async (req, res) => {
      const session = await sessionService.create({
        ...req.body,
        playerId: req.user?.id || req.body.playerId,
        hostCallsign: req.user?.callsign || req.body.hostCallsign,
      });
      res.status(201).json({ status: 'success', data: { session } });
    }),

    getSession: asyncHandler(async (req, res) => {
      const session = await sessionService.getById(req.params.id);
      res.status(200).json({ status: 'success', data: { session } });
    }),
  };
}
