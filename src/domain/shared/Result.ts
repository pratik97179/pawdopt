import type { DomainError } from "./DomainError";

export type Result<T> =
  { ok: true; value: T } | { ok: false; error: DomainError };

/**
 * Wraps a successful value.
 * @param value the outcome
 * @returns a successful Result
 */
export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

/**
 * Wraps a failure.
 * @param error what went wrong
 * @returns a failed Result
 */
export function err<T = never>(error: DomainError): Result<T> {
  return { ok: false, error };
}
