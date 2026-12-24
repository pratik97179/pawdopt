"use server";

import { revalidatePath } from "next/cache";
import { getActor } from "@/composition/auth";
import { updateMemberDetails } from "@/composition/user";
import type { SettingsState } from "@/ui/features/settings/settingsState";

/**
 * Saves the user's own name and foster tag.
 * @param _previous the form's last state
 * @param formData fields `name` and `isFoster`
 * @returns saved, or why it was refused
 */
export async function saveSettings(
  _previous: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const result = await updateMemberDetails(await getActor(), {
    name: String(formData.get("name") ?? ""),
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
  revalidatePath("/", "layout");
  return { status: "saved" };
}
