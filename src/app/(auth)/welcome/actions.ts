"use server";

import { redirect } from "next/navigation";
import { getActor } from "@/composition/auth";
import { chooseRole } from "@/composition/user";
import { safeNextPath } from "@/domain/user/NextPath";
import type { WelcomeState } from "@/ui/features/auth/welcomeState";

const SHELTER_START = "/shelter/register";

/**
 * Saves the chosen role and name, then sends the user on.
 * @param _previous the form's last state
 * @param formData fields `role`, `name` and `next`
 * @returns an error state; on success it redirects instead of returning
 */
export async function submitWelcome(
  _previous: WelcomeState,
  formData: FormData,
): Promise<WelcomeState> {
  const result = await chooseRole(await getActor(), {
    role: String(formData.get("role") ?? ""),
    name: String(formData.get("name") ?? ""),
  });
  if (!result.ok) {
    if (result.error.code === "CONFLICT") redirect("/");
    return {
      status: "invalid",
      message: result.error.message,
      fieldErrors: result.error.fieldErrors ?? {},
    };
  }
  redirect(
    result.value === "adopter"
      ? safeNextPath(String(formData.get("next") ?? ""))
      : SHELTER_START,
  );
}
