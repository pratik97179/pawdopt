"use server";

import { revalidatePath } from "next/cache";
import { getActor } from "@/composition/auth";
import { loadMatchCriteria, saveMatchCriteria } from "@/composition/criteria";
import { changeProfilePhoto, updateMemberDetails } from "@/composition/user";
import { refreshListedPets } from "@/composition/sharedPets";
import type { CriteriaAnswers } from "@/domain/matching/criteria";
import { profilePhotoUrl } from "@/domain/user/profilePhoto";
import type {
  HomeResult,
  PhotoResult,
  SettingsState,
} from "@/ui/features/settings/settingsState";

/**
 * Saves the user's own name, bio, area and foster tag.
 * @param _previous the form's last state
 * @param formData fields `name`, `bio`, `areaId` and `isFoster`
 * @returns saved, or why it was refused
 */
export async function saveSettings(
  _previous: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const result = await updateMemberDetails(await getActor(), {
    name: String(formData.get("name") ?? ""),
    bio: String(formData.get("bio") ?? ""),
    areaId: String(formData.get("areaId") ?? "") || null,
    isFoster: formData.has("isFoster"),
  });
  if (!result.ok) {
    return {
      status: "invalid",
      message: result.error.message,
      fieldErrors: result.error.fieldErrors ?? {},
    };
  }
  // The name also shows in the nav and on the user's pets.
  refreshListedPets();
  revalidatePath("/", "layout");
  return { status: "saved" };
}

/**
 * Replaces the user's photo, or removes it.
 * @param formData the new image in `photo`; none removes the photo
 * @returns the photo's new address, or why it was refused
 */
export async function savePhoto(formData: FormData): Promise<PhotoResult> {
  const file = formData.get("photo");
  const upload =
    file instanceof File ? new Uint8Array(await file.arrayBuffer()) : null;
  const result = await changeProfilePhoto(await getActor(), upload);
  if (!result.ok) return { ok: false, message: result.error.message };
  refreshListedPets();
  revalidatePath("/", "layout");
  return { ok: true, src: profilePhotoUrl(result.value) };
}

/**
 * Saves the user's home answers, keeping the place and radius they search in.
 * @param answers home, household and time away
 * @returns ok, or why they were refused
 */
export async function saveHome(answers: CriteriaAnswers): Promise<HomeResult> {
  const actor = await getActor();
  const { home, household, away } = answers;
  const saved = await saveMatchCriteria(actor, {
    ...(await loadMatchCriteria(actor)),
    home,
    household,
    away,
  });
  if (!saved.ok) return { ok: false, message: saved.error.message };
  if (!saved.value.stored) return { ok: false, message: "Sign in to continue." };
  revalidatePath("/", "layout");
  return { ok: true };
}
