import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import type { Actor } from "../../Actor";
import type { ProfilePhotoStore } from "../../ports/ProfilePhotoStore";
import type { UserRepository } from "../../ports/UserRepository";

type Deps = Readonly<{ users: UserRepository; photos: ProfilePhotoStore }>;

/**
 * Replaces or removes the signed-in user's photo and deletes the old file.
 * @param deps user store and photo store
 * @param actor the signed-in user, or null
 * @param upload the new image, or null to go without a photo
 * @returns the new photo's key or null, or UNAUTHENTICATED, NOT_FOUND or VALIDATION
 */
export async function changeProfilePhoto(
  { users, photos }: Deps,
  actor: Actor | null,
  upload: Uint8Array | null,
): Promise<Result<string | null>> {
  if (!actor) {
    return err(domainError("UNAUTHENTICATED", "Sign in to continue."));
  }
  const profile = await users.findProfile(actor.userId);
  if (!profile) {
    return err(domainError("NOT_FOUND", "We couldn't find your account."));
  }
  const key = upload && (await photos.save(upload));
  if (upload && !key) {
    const message = "We couldn't read that photo. Try a JPG or PNG.";
    return err(domainError("VALIDATION", message, { photo: message }));
  }
  await users.setPhoto(actor.userId, key);
  if (profile.photoKey) await photos.remove(profile.photoKey);
  return ok(key);
}
