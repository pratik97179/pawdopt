import { domainError } from "../shared/DomainError";
import { err, ok, type Result } from "../shared/Result";

export const BIO_MAX_LENGTH = 300;

/**
 * Checks what a member writes about themselves.
 * @param raw what they typed; may be empty
 * @returns the trimmed text, or VALIDATION on `bio`
 */
export function parseBio(raw: string): Result<string> {
  // Browsers submit line breaks as \r\n but count them as one character.
  const bio = raw.replace(/\r\n/g, "\n").trim();
  if (bio.length <= BIO_MAX_LENGTH) return ok(bio);
  const message = `Use ${BIO_MAX_LENGTH} characters or fewer.`;
  return err(domainError("VALIDATION", message, { bio: message }));
}
