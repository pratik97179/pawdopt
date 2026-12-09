import { z } from "zod";

export const DISMISSED_COOKIE = "pd_dismissed";
export const MAX_REMEMBERED = 60;

const idsSchema = z.array(z.uuid());

/**
 * Reads the pets a guest has passed on during this session.
 * @param raw cookie value, if any
 * @returns pet ids; empty when absent or malformed
 */
export function decodeDismissed(raw: string | undefined): readonly string[] {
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
 * @param petId pet just passed on
 * @returns the cookie value
 */
export function encodeDismissed(
  current: readonly string[],
  petId: string,
): string {
  const next = [...current.filter((id) => id !== petId), petId];
  return JSON.stringify(next.slice(-MAX_REMEMBERED));
}
