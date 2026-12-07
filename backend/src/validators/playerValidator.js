import { z } from 'zod';

export const createPlayerSchema = z
  .object({
    callsign: z
      .string()
      .trim()
      .min(2, 'Callsign must be at least 2 characters.')
      .max(24, 'Callsign must be at most 24 characters.')
      .regex(/^[A-Za-z0-9_-]+$/, 'Callsign may only contain letters, numbers, - and _.'),
    password: z.string().min(6).max(72).optional(),
  })
  .strict();

export const playerIdParamSchema = z.object({
  id: z.string().trim().min(1).max(64),
});
