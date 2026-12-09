import { z } from "zod";
import { RADIUS_OPTIONS_KM } from "@/domain/matching/criteria";
import { AGE_BANDS } from "@/domain/pet/ageBand";
import { PET_SEXES, PET_SIZES, SPECIES } from "@/domain/pet/Pet";

export const BROWSE_PAGE_SIZE = 24;
export const BROWSE_MAX_LIMIT = 240;

const flag = z
  .literal("1")
  .transform(() => true)
  .optional()
  .catch(undefined);

const choice = <T extends readonly [string, ...string[]]>(values: T) =>
  z.enum(values).optional().catch(undefined);

const radius = z
  .string()
  .transform(Number)
  .pipe(
    z
      .number()
      .refine((km) => RADIUS_OPTIONS_KM.some((option) => option === km)),
  )
  .optional()
  .catch(undefined);

const limit = z
  .string()
  .transform(Number)
  .pipe(z.number().int().min(BROWSE_PAGE_SIZE).max(BROWSE_MAX_LIMIT))
  .optional()
  .catch(undefined);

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
  radius,
  locality: z.uuid().optional().catch(undefined),
  limit,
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

/** The filters the rail and sheet edit; area and page size stay out. */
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
