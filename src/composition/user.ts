import path from "node:path";
import {
  completeWelcome as completeWelcomeUseCase,
  type CompleteWelcomeInput,
} from "@/application/use-cases/user/CompleteWelcome";
import { updateMemberDetails as updateMemberDetailsUseCase } from "@/application/use-cases/user/UpdateMemberDetails";
import type { ProfileDetails } from "@/application/ports/UserRepository";
import { changeProfilePhoto as changeProfilePhotoUseCase } from "@/application/use-cases/user/ChangeProfilePhoto";
import type { Actor } from "@/application/Actor";
import { getDb } from "@/infrastructure/db/client";
import { DrizzleAreaRepository } from "@/infrastructure/db/repositories/DrizzleAreaRepository";
import { DrizzleUserRepository } from "@/infrastructure/db/repositories/DrizzleUserRepository";
import { LocalProfilePhotoStore } from "@/infrastructure/storage/LocalProfilePhotoStore";

const photoStore = () =>
  new LocalProfilePhotoStore(
    path.join(process.env.UPLOAD_DIR || "public/uploads", "profiles"),
  );

/**
 * Runs CompleteWelcome against the database.
 * @param actor the signed-in user, or null
 * @param input display name and foster tag
 * @returns the use case result
 */
export function completeWelcome(
  actor: Actor | null,
  input: CompleteWelcomeInput,
) {
  return completeWelcomeUseCase(
    new DrizzleUserRepository(getDb()),
    actor,
    input,
  );
}

/**
 * Loads the signed-in user's own profile and the areas they can choose from.
 * @param actor the signed-in user, or null
 * @returns the profile and areas, or null when signed out or missing
 */
export async function loadOwnProfile(actor: Actor | null) {
  if (!actor) return null;
  const db = getDb();
  const [profile, areas] = await Promise.all([
    new DrizzleUserRepository(db).findProfile(actor.userId),
    new DrizzleAreaRepository(db).all(),
  ]);
  return profile ? { profile, areas } : null;
}

/**
 * Loads where the signed-in user lives.
 * @param actor the signed-in user, or null
 * @returns their area, or null when they have not chosen one
 */
export async function loadOwnArea(actor: Actor | null) {
  if (!actor) return null;
  const db = getDb();
  const profile = await new DrizzleUserRepository(db).findProfile(actor.userId);
  return profile?.areaId
    ? new DrizzleAreaRepository(db).find(profile.areaId)
    : null;
}

/**
 * Runs UpdateMemberDetails against the database.
 * @param actor the signed-in user, or null
 * @param input name, foster tag, bio and area
 * @returns the use case result
 */
export function updateMemberDetails(
  actor: Actor | null,
  input: ProfileDetails,
) {
  const db = getDb();
  return updateMemberDetailsUseCase(
    {
      users: new DrizzleUserRepository(db),
      areas: new DrizzleAreaRepository(db),
    },
    actor,
    input,
  );
}

/**
 * Runs ChangeProfilePhoto against the database and the upload folder.
 * @param actor the signed-in user, or null
 * @param upload the new image, or null to remove the photo
 * @returns the use case result
 */
export function changeProfilePhoto(
  actor: Actor | null,
  upload: Uint8Array | null,
) {
  return changeProfilePhotoUseCase(
    { users: new DrizzleUserRepository(getDb()), photos: photoStore() },
    actor,
    upload,
  );
}

/** Reads an uploaded profile photo; null when there is none under the key. */
export const readProfilePhoto = (key: string) => photoStore().read(key);
