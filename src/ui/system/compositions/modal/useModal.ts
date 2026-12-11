"use client";

import { useLayoutEffect, useRef } from "react";
import {
  useDismiss,
  type DismissReason,
} from "@/ui/system/foundations/behaviours/useDismiss";
import { useFocusScope } from "@/ui/system/foundations/behaviours/useFocusScope";
import { useScrollLock } from "@/ui/system/foundations/behaviours/useScrollLock";
import { useTopLayer } from "@/ui/system/foundations/behaviours/useTopLayer";
import { presets, type PresetName } from "@/ui/system/foundations/motion/presets";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";
import { usePresence } from "@/ui/system/foundations/motion/usePresence";

type Policy = Readonly<{
  /** asks the owner to close; it flips `open` */
  onClose: () => void;
  /** what closes it besides its own controls */
  dismiss: readonly Extract<DismissReason, "escape" | "outside">[];
  /** motion for the panel as it appears and leaves */
  enter: PresetName;
  exit: PresetName;
}>;

/**
 * Open and close policy shared by the modal overlays (Dialog, Sheet,
 * Lightbox): a native modal dialog in the top layer over a scrim, the page
 * inert and unscrollable, Tab trapped inside, and focus returned to whatever
 * opened it. Closing is immediate: the page answers, focus returns and ARIA
 * says closed while the exit plays on a non-modal layer; opening again
 * mid-exit retargets from where the panel is.
 * @param open whether it is open
 * @param policy close handler, dismiss reasons and panel motion
 * @returns whether to render, and the refs and props for `ModalLayer`
 */
export function useModal(open: boolean, { onClose, dismiss, enter, exit }: Policy) {
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const motion = useMotionScope();

  const { mounted, leaving } = usePresence(open, () =>
    Promise.all(
      [
        [panel.current, presets[exit]] as const,
        [scrim.current, presets.fadeOut] as const,
      ].map(([el, preset]) => (el ? motion.run(el, preset) : true)),
    ),
  );

  useLayoutEffect(() => {
    if (!open) return;
    const at = document.activeElement;
    opener.current = at instanceof HTMLElement ? at : null;
  }, [open]);

  const layer = useTopLayer<HTMLDialogElement>(mounted, open);
  useScrollLock(open);
  useDismiss(open, { on: dismiss, inside: [panel], onDismiss: onClose });
  useFocusScope(panel, open, { trap: true, restore: () => opener.current });

  useLayoutEffect(() => {
    if (!open || !panel.current) return;
    motion.play(panel.current, presets[enter]);
    if (scrim.current) motion.play(scrim.current, presets.fadeIn);
  }, [open, enter, motion]);

  return {
    mounted,
    layer: { ...layer, inert: leaving },
    panel,
    scrim,
  };
}
