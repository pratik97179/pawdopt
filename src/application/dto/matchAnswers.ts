import { z } from "zod";
import {
  AWAY_SPANS,
  HOME_KINDS,
  HOUSEHOLDS,
  RADIUS_OPTIONS_KM,
} from "@/domain/matching/criteria";

export const matchAnswersSchema = z.object({
  home: z.enum(HOME_KINDS),
  household: z.enum(HOUSEHOLDS),
  away: z.enum(AWAY_SPANS),
  localityId: z.uuid().optional(),
  radiusKm: z
    .number()
    .refine((km) => RADIUS_OPTIONS_KM.some((option) => option === km))
    .optional(),
});
