import { z } from 'zod';

export const createSessionSchema = z
  .object({
    levelId: z.number().int().min(1).max(5).default(1),
    hostCallsign: z.string().trim().min(2).max(24).optional(),
    playerId: z.string().trim().min(1).max(64).optional(),
  })
  .strict();

export const sessionIdParamSchema = z.object({
  id: z.string().trim().min(1).max(64),
});
