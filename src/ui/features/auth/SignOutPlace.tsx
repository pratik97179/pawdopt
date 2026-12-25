"use client";

import { useTransition } from "react";
import places from "@/ui/features/layout/Places.module.css";
import { Spinner } from "@/ui/system/primitives/Spinner/Spinner";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";

/**
 * The door out, among the other places of an account.
 * @param signOut ends the session
 * @param role set to menuitem inside a menu
 */
export function SignOutPlace({
  signOut,
  role,
}: Readonly<{ signOut: () => Promise<void>; role?: "menuitem" }>) {
  const [busy, start] = useTransition();
  return (
    <button
      type="button"
      role={role}
      className={places.place}
      aria-busy={busy || undefined}
      onClick={() => {
        if (!busy) start(signOut);
      }}
    >
      <span className={places.art} aria-hidden="true">
        {busy ? <Spinner /> : <Sticker name="door" sizes="4rem" />}
      </span>
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}
