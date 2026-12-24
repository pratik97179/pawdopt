import { domainError } from "../shared/DomainError";
import { err, ok, type Result } from "../shared/Result";

export const NAME_MAX_LENGTH = 80;

/**
 * Checks the name a member goes by.
 * @param raw what they typed
 * @returns the trimmed name, or VALIDATION on `name`
 */
export function parseMemberName(raw: string): Result<string> {
  const name = raw.trim();
  if (name.length > 0 && name.length <= NAME_MAX_LENGTH) return ok(name);
  const message =
    name.length === 0
      ? "Enter your name."
      : `Use ${NAME_MAX_LENGTH} characters or fewer.`;
  return err(domainError("VALIDATION", message, { name: message }));
}
