"use client";

import { useLayoutEffect, useRef } from "react";
import { supports } from "../platform";
import styles from "./TopLayer.module.css";

const popoverOpen = (el: HTMLElement) =>
  el.isConnected && el.matches(":popover-open");

/**
 * Lifts an overlay's layer above everything on the page. Where the Popover
 * API exists the layer is shown as a manual popover, so it sits in the
 * browser's top layer and no ancestor's stacking can bury it; elsewhere it is
 * a fixed layer at `depth-overlay`. A `<dialog>` layer marked `modal` is
 * shown with `showModal()` instead, which makes the rest of the page inert;
 * when `modal` turns off while it stays mounted (an exit playing) it drops to
 * a plain top-layer popover, so the page answers again at once. Dismissal
 * stays with `useDismiss`. Render the layer through a portal, only while
 * mounted.
 * @param open whether the layer is mounted
 * @param modal whether a dialog layer holds the page modal
 * @returns props for the layer element
 */
export function useTopLayer<T extends HTMLElement = HTMLDivElement>(
  open: boolean,
  modal = false,
) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    if (modal && el instanceof HTMLDialogElement && supports("modalDialog")) {
      if (!el.open) el.showModal();
      return () => {
        if (el.open) el.close();
      };
    }
    if (!supports("popover")) return;
    el.popover = "manual";
    el.showPopover();
    return () => {
      if (popoverOpen(el)) el.hidePopover();
    };
  }, [open, modal]);

  return { ref, className: styles.layer };
}
