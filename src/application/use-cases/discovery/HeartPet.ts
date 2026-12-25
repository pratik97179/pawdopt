import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import type { Actor } from "../../Actor";
import { heartPetSchema } from "../../dto/heartPet";
import type { ShortlistRepository } from "../../ports/ShortlistRepository";

type Deps = Readonly<{ shortlist: ShortlistRepository }>;

/**
 * Puts a pet on the shortlist or takes it off. Members are stored; guests and
 * other roles are validated only, the caller keeps them in a cookie.
 * @param deps shortlist store
 * @param actor the signed-in user, or null for a guest
 * @param input the pet id and whether it is hearted, unvalidated
 * @returns the pet id and whether it was stored, or VALIDATION / NOT_FOUND
 */
export async function heartPet(
  { shortlist }: Deps,
  actor: Actor | null,
  input: unknown,
): Promise<Result<{ petId: string; stored: boolean }>> {
  const parsed = heartPetSchema.safeParse(input);
  if (!parsed.success) {
    return err(
      domainError("VALIDATION", "We couldn't tell which pet that is."),
    );
  }
  const { petId, hearted } = parsed.data;
  if (actor?.role !== "member") return ok({ petId, stored: false });

  if (!hearted) {
    await shortlist.remove(actor.userId, petId);
    return ok({ petId, stored: true });
  }
  const found = await shortlist.add(actor.userId, petId);
  if (!found) return err(domainError("NOT_FOUND", "That pet is gone."));
  return ok({ petId, stored: true });
}
