"use client";

import { useLayoutEffect } from "react";

let holders = 0;

/**
 * Stops the page scrolling while active, counted so nested overlays share one
 * lock. It marks the root with `data-scroll-locked`; globals.css turns that
 * into `overflow: hidden` on `html` (the iOS-safe target). The overlay itself
 * sets `overscroll-behavior: contain` so its own scrolling never chains out.
 * @param active whether the lock is held
 */
export function useScrollLock(active: boolean) {
  useLayoutEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    if (holders++ === 0) root.dataset.scrollLocked = "";
    return () => {
      if (--holders === 0) delete root.dataset.scrollLocked;
    };
  }, [active]);
}
