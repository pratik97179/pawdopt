import { z } from "zod";
import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import type { Actor } from "../../Actor";
import { can } from "../../auth/policies";
import type { ListingRepository } from "../../ports/ListingRepository";

/** Where an owner can move their own pet. */
export const OWNER_STATUSES = ["available", "adopted", "archived"] as const;
export type OwnerStatus = (typeof OWNER_STATUSES)[number];

const schema = z.object({ petId: z.uuid(), status: z.enum(OWNER_STATUSES) });

/**
 * Marks the signed-in member's pet adopted, takes it down or lists it again.
 * @param deps pet store
 * @param actor the signed-in user, or null
 * @param input pet id and new status, unvalidated
 * @returns the new status, or UNAUTHENTICATED or NOT_FOUND
 */
export async function changeListingStatus(
  { listings }: Readonly<{ listings: ListingRepository }>,
  actor: Actor | null,
  input: unknown,
): Promise<Result<OwnerStatus>> {
  if (!actor || !can(actor, "pet.manageOwn")) {
    return err(domainError("UNAUTHENTICATED", "Sign in to continue."));
  }
  const parsed = schema.safeParse(input);
  const changed =
    parsed.success &&
    (await listings.setStatus(
      actor.userId,
      parsed.data.petId,
      parsed.data.status,
    ));
  return changed
    ? ok(parsed.data.status)
    : err(domainError("NOT_FOUND", "We couldn't find that pet."));
}
