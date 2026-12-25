"use client";

import { useLayoutEffect, useRef, useState } from "react";

/**
 * Keeps something mounted while it leaves, without holding state back. When
 * `open` turns false the state has already moved on (the trigger shows, focus
 * returns, ARIA says closed) and `leave` plays alongside it; the node
 * unmounts once `leave` settles. Opening again mid-exit keeps the node and
 * cancels the unmount, so the enter motion retargets from where it is.
 * @param open whether it should be present
 * @param leave starts the exit motion; resolves when it is over
 * @returns whether to render it, and whether it is leaving
 */
export function usePresence(open: boolean, leave: () => Promise<unknown>) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  const latest = useRef(leave);
  useLayoutEffect(() => {
    latest.current = leave;
  });

  useLayoutEffect(() => {
    if (open || !mounted) return;
    let live = true;
    void latest.current().then(() => {
      if (live) setMounted(false);
    });
    return () => {
      live = false;
    };
  }, [open, mounted]);

  return { mounted, leaving: mounted && !open };
}
