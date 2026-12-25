"use server";

import { revalidatePath } from "next/cache";
import { getActor } from "@/composition/auth";
import { changeListingStatus } from "@/composition/listing";

/**
 * Moves one of the signed-in member's pets to another status.
 * @param petId the pet's id
 * @param status available, adopted or archived
 * @returns ok, or why it was refused
 */
export async function setListingStatus(petId: string, status: string) {
  const result = await changeListingStatus(await getActor(), { petId, status });
  if (!result.ok) return { ok: false, message: result.error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}
