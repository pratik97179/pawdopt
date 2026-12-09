import { err, ok, type Result } from "../shared/Result";

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/**
 * Validates and normalises an email address.
 * @param raw text typed by the user
 * @returns the trimmed, lower-cased address, or a failure with user-facing copy
 */
export function parseEmail(raw: string): Result<string> {
  const value = raw.trim().toLowerCase();
  if (value.length > 254 || !EMAIL.test(value)) {
    return err({
      code: "VALIDATION",
      message: "Enter an email like name@example.com",
    });
  }
  return ok(value);
}
