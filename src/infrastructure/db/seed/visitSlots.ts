import type { Transaction } from "../connection";
import { visitSlots } from "../schema";
import { seedId } from "./ids";
import { SHELTERS, type ShelterSlug } from "./shelters";

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAYS_AHEAD = 14;
const IST_TIMES = ["11:00", "16:00"];

/**
 * Lists the visit times for the 14 days after today, as Bengaluru sees today.
 * @param now seeding time
 * @returns start instants, earliest first
 */
export function upcomingSlotStarts(now: Date): Date[] {
  return Array.from({ length: DAYS_AHEAD }, (_, i) => {
    const day = new Date(now.getTime() + IST_OFFSET_MS + (i + 1) * DAY_MS)
      .toISOString()
      .slice(0, 10);
    return IST_TIMES.map((time) => new Date(`${day}T${time}:00+05:30`));
  }).flat();
}

/**
 * Inserts open slots for every verified shelter; booked slots are left alone.
 * @param tx seed transaction
 * @param shelterIds shelter id by slug
 * @param now seeding time
 * @returns when the slots exist
 */
export async function seedVisitSlots(
  tx: Transaction,
  shelterIds: Map<ShelterSlug, string>,
  now: Date,
): Promise<void> {
  const rows = SHELTERS.filter((s) => s.status === "verified").flatMap(
    (shelter) =>
      upcomingSlotStarts(now).map((startsAt) => ({
        id: seedId("slot", shelter.slug, startsAt.toISOString()),
        shelterId: shelterIds.get(shelter.slug)!,
        startsAt,
        durationMin: 45,
        capacity: 2,
      })),
  );
  await tx.insert(visitSlots).values(rows).onConflictDoNothing();
}
