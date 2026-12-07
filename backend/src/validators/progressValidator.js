import { z } from 'zod';

const beadStateSchema = z
  .object({
    id: z.string().trim().min(1).max(32),
    conduitIndex: z.number().int().min(0).max(5),
    colIndex: z.number().int().min(0).max(6),
  })
  .strict();

export const submitProgressSchema = z
  .object({
    playerId: z.string().trim().min(1).max(64),
    levelId: z.number().int().min(1).max(6),
    elapsedSeconds: z.number().min(0.5).max(3600),
    moves: z.number().int().min(1).max(9999),
    remainingEnergy: z.number().min(0).max(100),
    boardState: z.array(beadStateSchema).min(1).max(32),
  })
  .strict();

export const updateProgressSchema = z
  .object({
    levelId: z.number().int().min(1).max(6),
    elapsedSeconds: z.number().min(0.5).max(3600),
    moves: z.number().int().min(1).max(9999),
    remainingEnergy: z.number().min(0).max(100),
    boardState: z.array(beadStateSchema).min(1).max(32),
  })
  .strict();

export const playerProgressParamSchema = z.object({
  playerId: z.string().trim().min(1).max(64),
});
