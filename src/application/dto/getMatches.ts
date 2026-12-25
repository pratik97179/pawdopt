import { z } from "zod";
import { matchAnswersSchema } from "./matchAnswers";

export const DEFAULT_PAGE_SIZE = 24;
export const MAX_PAGE_SIZE = 48;

export const getMatchesSchema = z.object({
  criteria: matchAnswersSchema,
  cursor: z.string().min(1).nullish(),
  limit: z.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});

export type GetMatchesInput = z.input<typeof getMatchesSchema>;
