"use client";

import { useFormStatus } from "react-dom";
import { Action } from "@/ui/system/primitives/Action/Action";

/** Submits the sign-out form it sits in, and loads until that is done. */
export function SignOutButton() {
  return (
    <Action type="submit" emphasis="secondary" pending={useFormStatus().pending}>
      Sign out
    </Action>
  );
}
