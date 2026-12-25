import { z } from "zod";
import {
  AWAY_SPANS,
  HOME_KINDS,
  HOUSEHOLDS,
  MAX_RADIUS_KM,
} from "@/domain/matching/criteria";

export const placeSchema = z.object({
  name: z.string().trim().min(1).max(60),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const radiusSchema = z.number().int().min(0).max(MAX_RADIUS_KM);

export const locationSchema = z.object({
  place: placeSchema.optional(),
  radiusKm: radiusSchema.optional(),
});

export const matchAnswersSchema = z.object({
  home: z.enum(HOME_KINDS),
  household: z.enum(HOUSEHOLDS),
  away: z.enum(AWAY_SPANS),
  place: placeSchema.optional(),
  radiusKm: radiusSchema.optional(),
});
