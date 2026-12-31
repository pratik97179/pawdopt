"use server";

import { revalidatePath } from "next/cache";
import { getActor } from "@/composition/auth";
import { listPet } from "@/composition/listing";
import { refreshListedPets } from "@/composition/sharedPets";
import type { ListingResult } from "@/ui/features/listing/listingState";

/** Reads the form's JSON answers; anything unreadable counts as no answers. */
function parseAnswers(value: FormDataEntryValue | null): unknown {
  try {
    return JSON.parse(String(value));
  } catch {
    return null;
  }
}

/**
 * Lists the signed-in member's pet.
 * @param formData answers as JSON in `answers`, and `photos`, cover first
 * @returns the new pet's id, or why it was refused
 */
export async function createListing(formData: FormData): Promise<ListingResult> {
  const files = formData
    .getAll("photos")
    .filter((entry): entry is File => entry instanceof File);
  const uploads = await Promise.all(
    files.map(async (file) => new Uint8Array(await file.arrayBuffer())),
  );
  const result = await listPet(
    await getActor(),
    parseAnswers(formData.get("answers")),
    uploads,
  );
  if (!result.ok) {
    const { message, fieldErrors = {} } = result.error;
    return { ok: false, message, fieldErrors };
  }
  refreshListedPets();
  revalidatePath("/", "layout");
  return { ok: true, id: result.value };
}
