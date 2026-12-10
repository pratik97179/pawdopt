import { sql } from "drizzle-orm";
import { pets } from "../schema";

const MONTHS_PER_YEAR = 12;

export const waitingDaysSql = sql<number>`coalesce(floor(extract(epoch from (now() - ${pets.listedAt})) / 86400), 0)::int`;

/** Age in months from the shelter's estimate, else the birth date; null when neither is known. */
export function ageInMonths(estimate: number | null, birthDate: string | null) {
  if (estimate !== null) return estimate;
  if (!birthDate) return null;
  const born = new Date(birthDate);
  const now = new Date();
  return (
    (now.getUTCFullYear() - born.getUTCFullYear()) * MONTHS_PER_YEAR +
    now.getUTCMonth() -
    born.getUTCMonth()
  );
}
