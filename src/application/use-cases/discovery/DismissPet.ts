import { dismissedUntil } from "@/domain/matching/dismissal";
import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import type { Actor } from "../../Actor";
import { dismissPetSchema } from "../../dto/dismissPet";
import type { DismissalRepository } from "../../ports/DismissalRepository";

type Deps = Readonly<{ dismissals: DismissalRepository }>;

/**
 * Hides a pet from the deck for 30 days. Adopters are stored; guests and
 * other roles are validated only, the caller keeps them in session memory.
 * @param deps dismissal store
 * @param actor the signed-in user, or null for a guest
 * @param input the pet id, unvalidated
 * @param now the current time
 * @returns the pet id and whether it was stored, or VALIDATION / NOT_FOUND
 */
export async function dismissPet(
  { dismissals }: Deps,
  actor: Actor | null,
  input: unknown,
  now: Date = new Date(),
): Promise<Result<{ petId: string; stored: boolean }>> {
  const parsed = dismissPetSchema.safeParse(input);
  if (!parsed.success) {
    return err(
      domainError("VALIDATION", "We couldn't tell which pet that is."),
    );
  }
  const { petId } = parsed.data;
  if (actor?.role !== "adopter") return ok({ petId, stored: false });

  const found = await dismissals.dismiss(
    actor.userId,
    petId,
    dismissedUntil(now),
  );
  if (!found) return err(domainError("NOT_FOUND", "That pet is gone."));
  return ok({ petId, stored: true });
}
