"use server";

import { signIn } from "@/composition/auth";
import { limitSignInLinks } from "@/composition/rateLimit";
import { parseEmail } from "@/domain/user/Email";
import { safeNextPath } from "@/domain/user/NextPath";
import type { SignInState } from "@/ui/features/auth/signInState";

/**
 * Emails a sign-in link to the address in the form.
 * @param _previous the form's last state
 * @param formData fields `email` and `next`
 * @returns the next form state: sent, an inline field error, the rate-limit notice, or a send failure
 */
export async function requestSignInLink(
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const parsed = parseEmail(String(formData.get("email") ?? ""));
  if (!parsed.ok) {
    return { status: "invalid", message: parsed.error.message };
  }
  const allowance = await limitSignInLinks(parsed.value);
  if (!allowance.ok) {
    return { status: "limited", message: allowance.error.message };
  }
  const redirectTo = safeNextPath(String(formData.get("next") ?? ""));
  try {
    const target = await signIn("resend", {
      email: parsed.value,
      redirect: false,
      redirectTo,
    });
    if (typeof target === "string" && target.includes("error=")) {
      return { status: "failed" };
    }
    return { status: "sent", email: parsed.value };
  } catch {
    return { status: "failed" };
  }
}
