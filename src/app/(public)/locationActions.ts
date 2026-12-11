"use server";

import { getActor } from "@/composition/auth";
import { loadMatchCriteria, saveMatchCriteria } from "@/composition/criteria";
import { locationSchema } from "@/application/dto/matchAnswers";
import { rememberLocation } from "./viewer";

/**
 * Saves where the viewer looks from, for every page. A signed-in adopter's
 * saved answers carry the same place, so their other devices follow.
 * @param input the place and radius, both optional, unvalidated
 * @returns ok, or a message to show
 */
export async function saveLocation(
  input: unknown,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const parsed = locationSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Check the area and try again." };
  }
  const location = { place: parsed.data.place, radiusKm: parsed.data.radiusKm };
  await rememberLocation(location);

  const actor = await getActor();
  const saved = await loadMatchCriteria(actor);
  if (saved) {
    const synced = await saveMatchCriteria(actor, { ...saved, ...location });
    if (!synced.ok) return { ok: false, message: synced.error.message };
  }
  return { ok: true };
}
