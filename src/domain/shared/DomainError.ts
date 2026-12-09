export const DOMAIN_ERROR_CODES = [
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "NOT_FOUND",
  "VALIDATION",
  "CONFLICT",
  "RATE_LIMITED",
] as const;

export type DomainErrorCode = (typeof DOMAIN_ERROR_CODES)[number];

export type DomainError = {
  code: DomainErrorCode;
  message: string;
  fieldErrors?: Record<string, string>;
};

/**
 * Builds a DomainError.
 * @param code error category
 * @param message user-facing copy
 * @param fieldErrors per-field messages for form input
 * @returns the error object
 */
export function domainError(
  code: DomainErrorCode,
  message: string,
  fieldErrors?: Record<string, string>,
): DomainError {
  return fieldErrors ? { code, message, fieldErrors } : { code, message };
}
