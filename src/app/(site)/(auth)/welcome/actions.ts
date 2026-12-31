"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getActor } from "@/composition/auth";
import { completeWelcome } from "@/composition/user";
import { refreshListedPets } from "@/composition/sharedPets";
import { safeNextPath } from "@/domain/user/NextPath";
import type { WelcomeState } from "@/ui/features/auth/welcomeState";

/**
 * Saves the name and foster tag, then sends the user on.
 * @param _previous the form's last state
 * @param formData fields `name`, `isFoster` and `next`
 * @returns an error state; on success it redirects instead of returning
 */
export async function submitWelcome(
  _previous: WelcomeState,
  formData: FormData,
): Promise<WelcomeState> {
  const result = await completeWelcome(await getActor(), {
    name: String(formData.get("name") ?? ""),
    isFoster: formData.has("isFoster"),
  });
  if (!result.ok) {
    if (result.error.code === "CONFLICT") redirect("/");
    return {
      status: "invalid",
      message: result.error.message,
      fieldErrors: result.error.fieldErrors ?? {},
    };
  }
  // Links prefetched before setup are cached as redirects back to /welcome.
  refreshListedPets();
  revalidatePath("/", "layout");
  redirect(safeNextPath(String(formData.get("next") ?? "")));
}
