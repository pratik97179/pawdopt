"use client";

import { useFormStatus } from "react-dom";
import rows from "./AccountRow.module.css";
import { SignOutLabel } from "./SignOutLabel";

/** Submits the sign-out form it sits in, and loads until that is done. */
export function SignOutRow() {
  const { pending } = useFormStatus();
  return (
    <button
      type={pending ? "button" : "submit"}
      className={rows.row}
      aria-busy={pending || undefined}
    >
      <SignOutLabel busy={pending} />
    </button>
  );
}
