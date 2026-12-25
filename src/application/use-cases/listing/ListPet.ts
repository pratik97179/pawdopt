import { MAX_LISTING_PHOTOS } from "@/domain/pet/listingLimits";
import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import type { Actor } from "../../Actor";
import { can } from "../../auth/policies";
import { parsePetListing } from "../../dto/petListing";
import type { AreaRepository } from "../../ports/AreaRepository";
import type { ListingRepository } from "../../ports/ListingRepository";
import type { PetPhotoStore, StoredPetPhoto } from "../../ports/PetPhotoStore";
import type { UserRepository } from "../../ports/UserRepository";

type Deps = Readonly<{
  listings: ListingRepository;
  users: UserRepository;
  areas: AreaRepository;
  photos: PetPhotoStore;
}>;

const refuse = (field: string, message: string) =>
  err(domainError("VALIDATION", message, { [field]: message }));

/**
 * Lists a pet for adoption under the signed-in member. A pet shows up in its
 * owner's area, so the chosen area is saved to the member's profile too.
 * @param deps pet, user, area and photo stores
 * @param actor the signed-in user, or null
 * @param input the form's answers, unvalidated
 * @param uploads the pet's photos, cover first
 * @returns the new pet's id, or UNAUTHENTICATED, FORBIDDEN, NOT_FOUND or VALIDATION
 */
export async function listPet(
  { listings, users, areas, photos }: Deps,
  actor: Actor | null,
  input: unknown,
  uploads: readonly Uint8Array[],
): Promise<Result<string>> {
  if (!actor) {
    return err(domainError("UNAUTHENTICATED", "Sign in to list a pet."));
  }
  if (!can(actor, "pet.manageOwn")) {
    return err(domainError("FORBIDDEN", "Your account can't list pets."));
  }
  const parsed = parsePetListing(input);
  if (!parsed.ok) return parsed;
  if (uploads.length === 0) return refuse("photos", "Add at least one photo.");
  if (uploads.length > MAX_LISTING_PHOTOS) {
    return refuse("photos", `Use ${MAX_LISTING_PHOTOS} photos or fewer.`);
  }
  const { area, ...pet } = parsed.value;
  const profile = await users.findProfile(actor.userId);
  if (!profile) {
    return err(domainError("NOT_FOUND", "We couldn't find your account."));
  }

  const saved = await Promise.all(uploads.map((bytes) => photos.save(bytes)));
  const stored = saved.filter((photo): photo is StoredPetPhoto => !!photo);
  const discard = () =>
    Promise.all(stored.map(({ pathBase }) => photos.remove(pathBase)));
  if (stored.length < uploads.length) {
    await discard();
    return refuse("photos", "We couldn't read a photo. Try a JPG or PNG.");
  }

  try {
    const areaId = await areas.resolve(area);
    if (profile.areaId !== areaId) {
      const { name, isFoster, bio } = profile;
      await users.updateDetails(actor.userId, {
        name: name ?? "",
        isFoster,
        bio,
        areaId,
      });
    }
    const id = await listings.create({
      ...pet,
      ownerId: actor.userId,
      photos: stored.map((photo, index) => ({
        ...photo,
        alt: `${pet.name}, ${pet.breed.toLowerCase()}, photo ${index + 1}`,
      })),
    });
    return ok(id);
  } catch (error) {
    await discard();
    throw error;
  }
}
