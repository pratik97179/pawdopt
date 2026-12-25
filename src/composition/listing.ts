import path from "node:path";
import type { Actor } from "@/application/Actor";
import { changeListingStatus as changeStatusUseCase } from "@/application/use-cases/listing/ChangeListingStatus";
import { listPet as listPetUseCase } from "@/application/use-cases/listing/ListPet";
import { getDb } from "@/infrastructure/db/client";
import { DrizzleAreaRepository } from "@/infrastructure/db/repositories/DrizzleAreaRepository";
import { DrizzleListingRepository } from "@/infrastructure/db/repositories/DrizzleListingRepository";
import { DrizzleUserRepository } from "@/infrastructure/db/repositories/DrizzleUserRepository";
import { LocalPetPhotoStore } from "@/infrastructure/storage/LocalPetPhotoStore";

const photoStore = () =>
  new LocalPetPhotoStore(
    path.join(process.env.UPLOAD_DIR || "public/uploads", "pets"),
  );

/**
 * Runs ListPet against the database and the upload folder.
 * @param actor the signed-in user, or null
 * @param input the form's answers, unvalidated
 * @param uploads the pet's photos, cover first
 * @returns the use case result
 */
export function listPet(
  actor: Actor | null,
  input: unknown,
  uploads: readonly Uint8Array[],
) {
  const db = getDb();
  return listPetUseCase(
    {
      listings: new DrizzleListingRepository(db),
      users: new DrizzleUserRepository(db),
      areas: new DrizzleAreaRepository(db),
      photos: photoStore(),
    },
    actor,
    input,
    uploads,
  );
}

/**
 * Loads the pets the signed-in member has listed.
 * @param actor the signed-in user, or null
 * @returns their pets, newest first; none when signed out
 */
export async function loadOwnListings(actor: Actor | null) {
  return actor
    ? new DrizzleListingRepository(getDb()).ownedBy(actor.userId)
    : [];
}

/**
 * Runs ChangeListingStatus against the database.
 * @param actor the signed-in user, or null
 * @param input pet id and new status, unvalidated
 * @returns the use case result
 */
export function changeListingStatus(actor: Actor | null, input: unknown) {
  return changeStatusUseCase(
    { listings: new DrizzleListingRepository(getDb()) },
    actor,
    input,
  );
}

/** Reads one size of an uploaded pet photo; null when there is none. */
export const readPetPhoto = (file: string) => photoStore().read(file);
