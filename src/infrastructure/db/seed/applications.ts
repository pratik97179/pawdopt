import { inArray } from "drizzle-orm";
import type { Transaction } from "../connection";
import { applicationEvents, applications, threads } from "../schema";
import { seedId } from "./ids";
import { petId } from "./pets";
import type { ShelterSlug } from "./shelters";
import { ADOPTER_PROFILE, TEST_USERS, type TestUserKey } from "./users";

const SHELTER: ShelterSlug = "riverside-paws";

const SAMPLES = [
  { pet: "Biscuit", status: "in_review" },
  { pet: "Miso", status: "submitted" },
] as const;

const sampleId = (pet: string) => seedId("application", pet);

/**
 * Inserts the sample applications with their history and message threads.
 * @param tx seed transaction
 * @param shelterIds shelter id by slug
 * @param userIds user id by test account
 * @returns when the applications exist
 */
export async function seedApplications(
  tx: Transaction,
  shelterIds: Map<ShelterSlug, string>,
  userIds: Record<TestUserKey, string>,
): Promise<void> {
  await tx
    .insert(applications)
    .values(
      SAMPLES.map(({ pet, status }) => ({
        id: sampleId(pet),
        petId: petId(SHELTER, pet),
        adopterId: userIds.adopter,
        shelterId: shelterIds.get(SHELTER)!,
        status,
        answers: {
          sleepingPlace: "A bed in the living room, away from the balcony.",
          firstWeeksPlan: "Two weeks of leave, short walks and a quiet house.",
        },
        profileSnapshot: {
          ...ADOPTER_PROFILE,
          name: TEST_USERS.adopter.name,
        },
      })),
    )
    .onConflictDoNothing();

  // A sample is skipped when the adopter already has an open application for
  // that pet, so history is only added to samples that exist.
  const present = await tx
    .select({ id: applications.id, status: applications.status })
    .from(applications)
    .where(
      inArray(
        applications.id,
        SAMPLES.map((s) => sampleId(s.pet)),
      ),
    );
  if (present.length === 0) return;

  const events = SAMPLES.filter(({ pet }) =>
    present.some((row) => row.id === sampleId(pet)),
  ).flatMap(({ pet, status }) => {
    const submitted = {
      id: seedId("event", pet, "submitted"),
      applicationId: sampleId(pet),
      fromStatus: null,
      toStatus: "submitted" as const,
      actorId: userIds.adopter,
    };
    if (status === "submitted") return [submitted];
    const reviewed = {
      id: seedId("event", pet, status),
      applicationId: sampleId(pet),
      fromStatus: "submitted" as const,
      toStatus: status,
      actorId: userIds.staff,
    };
    return [submitted, reviewed];
  });

  await tx.insert(applicationEvents).values(events).onConflictDoNothing();
  await tx
    .insert(threads)
    .values(
      present.map((row) => ({
        id: seedId("thread", row.id),
        applicationId: row.id,
      })),
    )
    .onConflictDoNothing();
}
