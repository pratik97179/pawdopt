"use client";

import { useLinkStatus } from "next/link";

/** Marks the link it sits in while its page is on the way, so the nav answers the click at once. */
export function LinkPending() {
  const { pending } = useLinkStatus();
  return pending ? <span hidden data-pending /> : null;
}
