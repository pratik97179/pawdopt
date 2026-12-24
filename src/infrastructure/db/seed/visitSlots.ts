import type { Transaction } from "../connection";
import { visitSlots } from "../schema";
import { seedId } from "./ids";
import { PETS } from "./pets";
import type { TestUserKey } from "./users";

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
 * Inserts open slots for everyone listing a pet; booked slots are left alone.
 * @param tx seed transaction
 * @param userIds user id by test account
 * @param now seeding time
 * @returns when the slots exist
 */
export async function seedVisitSlots(
  tx: Transaction,
  userIds: Record<TestUserKey, string>,
  now: Date,
): Promise<void> {
  const owners = [...new Set(PETS.map((pet) => pet.owner))];
  const rows = owners.flatMap((owner) =>
    upcomingSlotStarts(now).map((startsAt) => ({
      id: seedId("slot", owner, startsAt.toISOString()),
      ownerId: userIds[owner],
      startsAt,
      durationMin: 45,
      capacity: 2,
    })),
  );
  await tx.insert(visitSlots).values(rows).onConflictDoNothing();
}
