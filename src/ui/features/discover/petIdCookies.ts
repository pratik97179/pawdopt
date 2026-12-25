import { z } from "zod";

/** Pets a guest passed on during this session. */
export const DISMISSED_COOKIE = "pd_dismissed";
/** Pets a guest hearted. */
export const HEARTED_COOKIE = "pd_hearted";
export const HEARTED_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
export const MAX_REMEMBERED = 60;

const idsSchema = z.array(z.uuid());

/**
 * Reads the pets a guest cookie remembers.
 * @param raw cookie value, if any
 * @returns pet ids; empty when absent or malformed
 */
export function decodePetIds(raw: string | undefined): readonly string[] {
  if (!raw) return [];
  try {
    const parsed = idsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

/**
 * Adds a pet to the remembered ids, newest last, dropping the oldest past the cap.
 * @param current ids already remembered
 * @param petId pet to remember
 * @returns the cookie value
 */
export function encodePetIds(
  current: readonly string[],
  petId: string,
): string {
  const next = [...current.filter((id) => id !== petId), petId];
  return JSON.stringify(next.slice(-MAX_REMEMBERED));
}
