import { asyncHandler } from '../utils/asyncHandler.js';

export function createPlayerController(playerService) {
  return {
    createPlayer: asyncHandler(async (req, res) => {
      const result = await playerService.createOrAuthenticate(req.body);
      res.status(201).json({ status: 'success', data: result });
    }),
    getPlayer: asyncHandler(async (req, res) => {
      const player = await playerService.getById(req.params.id);
      res.status(200).json({ status: 'success', data: { player } });
    }),
  };
}
