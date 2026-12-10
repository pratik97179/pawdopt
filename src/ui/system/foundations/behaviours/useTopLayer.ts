"use client";

import { useLayoutEffect, useRef } from "react";
import { supports } from "../platform";
import styles from "./TopLayer.module.css";

/**
 * Lifts an overlay's layer above everything on the page. Where the Popover
 * API exists the layer is shown as a manual popover, so it sits in the
 * browser's top layer and no ancestor's stacking can bury it; elsewhere it is
 * a fixed layer at `depth-overlay`. Dismissal stays with `useDismiss`.
 * Render the layer through a portal, only while open.
 * @param open whether the layer is mounted
 * @returns props for the layer element
 */
export function useTopLayer(open: boolean) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!open || !el || !supports("popover")) return;
    el.popover = "manual";
    el.showPopover();
    return () => {
      if (el.isConnected && el.matches(":popover-open")) el.hidePopover();
    };
  }, [open]);

  return { ref, className: styles.layer };
}
