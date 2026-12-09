import { z } from "zod";
import { AWAY_SPANS, HOME_KINDS, HOUSEHOLDS } from "@/domain/matching/criteria";

export const DEFAULT_PAGE_SIZE = 24;
export const MAX_PAGE_SIZE = 48;

export const getMatchesSchema = z.object({
  criteria: z.object({
    home: z.enum(HOME_KINDS),
    household: z.enum(HOUSEHOLDS),
    away: z.enum(AWAY_SPANS),
    localityId: z.uuid().optional(),
    radiusKm: z.number().positive().max(100).optional(),
  }),
  cursor: z.string().min(1).nullish(),
  limit: z.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});

export type GetMatchesInput = z.input<typeof getMatchesSchema>;
