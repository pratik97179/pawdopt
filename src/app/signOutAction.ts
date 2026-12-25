"use server";

import { signOut } from "@/composition/auth";

/** Ends the session and sends the user to the home page. */
export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
