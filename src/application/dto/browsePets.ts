import { z } from "zod";
import { AWAY_SPANS, HOME_KINDS, HOUSEHOLDS } from "@/domain/matching/criteria";
import { BROWSE_SORTS } from "@/domain/pet/browseSort";
import { AGE_BANDS } from "@/domain/pet/ageBand";
import { PET_SEXES, PET_SIZES, SPECIES } from "@/domain/pet/Pet";
import { placeSchema, radiusSchema } from "./matchAnswers";

export const BROWSE_PAGE_SIZE = 24;

const flag = z
  .literal("1")
  .transform(() => true)
  .optional()
  .catch(undefined);

const choice = <T extends readonly [string, ...string[]]>(values: T) =>
  z.enum(values).optional().catch(undefined);

const numberParam = <T extends z.ZodNumber>(schema: T) =>
  z.coerce.number().pipe(schema).optional().catch(undefined);

const querySchema = z.object({
  species: choice(SPECIES),
  age: choice(AGE_BANDS),
  size: choice(PET_SIZES),
  sex: choice(PET_SEXES),
  kids: flag,
  cats: flag,
  dogs: flag,
  flat: flag,
  reserved: flag,
  radius: numberParam(radiusSchema),
  near: placeSchema.shape.name.optional().catch(undefined),
  lat: numberParam(placeSchema.shape.lat),
  lng: numberParam(placeSchema.shape.lng),
  sort: choice(BROWSE_SORTS),
  home: choice(HOME_KINDS),
  household: choice(HOUSEHOLDS),
  away: choice(AWAY_SPANS),
  cursor: z.string().min(1).max(200).optional().catch(undefined),
});

export type BrowseQuery = z.output<typeof querySchema>;

type Params = Readonly<Record<string, string | string[] | undefined>>;

/**
 * Reads browse filters from URL query params, ignoring unknown or invalid values.
 * @param params query params as Next.js or URLSearchParams entries
 * @returns the valid filters; never throws
 */
export function parseBrowseQuery(params: Params): BrowseQuery {
  const first = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const keys = Object.keys(querySchema.shape);
  const raw = Object.fromEntries(keys.map((key) => [key, first(key)]));
  return querySchema.parse(raw);
}

/** The filters the rail and sheet edit; area, sort and paging stay out. */
export const FILTER_KEYS = [
  "species",
  "age",
  "size",
  "sex",
  "kids",
  "cats",
  "dogs",
  "flat",
  "reserved",
  "radius",
] as const satisfies readonly (keyof BrowseQuery)[];

/**
 * Counts the filters that narrow the results.
 * @param query parsed filters
 * @returns how many of the rail's filters are set
 */
export function activeFilterCount(query: BrowseQuery): number {
  return FILTER_KEYS.filter((key) => query[key] !== undefined).length;
}
