import { z } from "zod";
import { AWAY_SPANS, HOME_KINDS, HOUSEHOLDS } from "@/domain/matching/criteria";

export const matchAnswersSchema = z.object({
  home: z.enum(HOME_KINDS),
  household: z.enum(HOUSEHOLDS),
  away: z.enum(AWAY_SPANS),
});
