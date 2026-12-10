"use client";

import { useRef, useState, type RefObject } from "react";
import { tabbableAfter } from "@/ui/system/foundations/behaviours/tabbable";
import { useDismiss, type DismissReason } from "@/ui/system/foundations/behaviours/useDismiss";
import { useFocusScope } from "@/ui/system/foundations/behaviours/useFocusScope";
import { useTopLayer } from "@/ui/system/foundations/behaviours/useTopLayer";
import { gather, presets, scatter } from "@/ui/system/foundations/motion/presets";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";
import { usePresence } from "@/ui/system/foundations/motion/usePresence";

type Parts = Readonly<{
  /** the element the options burst from */
  trigger: RefObject<HTMLElement | null>;
  /** the panel: presses and focus inside it keep the burst open */
  panel: RefObject<HTMLElement | null>;
  /** the container whose children are the options */
  options: RefObject<HTMLElement | null>;
  /** elements that fade out while the options are pulled back */
  fades: readonly RefObject<HTMLElement | null>[];
}>;

const DISMISS: readonly DismissReason[] = ["escape", "tab", "outside", "scroll", "resize"];

/**
 * Open and close policy shared by the burst patterns: options spring out of
 * a trigger over a halo, in the top layer, and are pulled back into it on
 * close. Closing is immediate (the trigger, focus and ARIA update at once);
 * the gather plays alongside while the layer stays mounted, and opening again
 * mid-gather scatters from where the options are. Escape, a press outside the
 * panel, scrolling or resizing close it and return focus to the trigger; Tab
 * closes it and moves on to the control after the trigger (Shift+Tab lands on
 * the trigger).
 * @param parts the trigger, panel, options container and fading parts
 * @returns whether it is open, whether the layer is mounted, whether it is
 *   leaving (the trigger's stand-in settles back into its resting look
 *   meanwhile), show, close, `burst` to spring the options out once placed,
 *   the motion scope for extra entrances, and props for the layer element
 *   (inert while leaving, so nothing in it can be pressed or tabbed to)
 */
export function useBurst({ trigger, panel, options, fades }: Parts) {
  const [open, setOpen] = useState(false);
  const leave = useRef<"trigger" | "onward">("trigger");
  const motion = useMotionScope();

  const { mounted, leaving } = usePresence(open, () => {
    if (!options.current || !trigger.current) return Promise.resolve();
    const into = trigger.current.getBoundingClientRect();
    return Promise.all([
      motion.stagger([...options.current.children], gather(into), { step: "tight" }),
      ...fades.flatMap((ref) => (ref.current ? [motion.run(ref.current, presets.fadeOut)] : [])),
    ]);
  });
  const layer = { ...useTopLayer(mounted), inert: leaving };

  const burst = (from: DOMRect) => {
    if (!options.current) return;
    fades.forEach((ref) => ref.current && motion.play(ref.current, presets.fadeIn));
    void motion.stagger([...options.current.children], scatter(from), { step: "loose" });
  };

  const close = () => setOpen(false);

  useDismiss(open, {
    on: DISMISS,
    inside: [panel],
    onDismiss: (reason, event) => {
      if (reason === "tab") {
        event.preventDefault();
        leave.current = (event as KeyboardEvent).shiftKey ? "trigger" : "onward";
      }
      close();
    },
  });

  useFocusScope(panel, open, {
    restore: () => {
      const from = trigger.current;
      if (!from) return null;
      return leave.current === "onward" ? (tabbableAfter(from) ?? from) : from;
    },
  });

  const show = () => {
    leave.current = "trigger";
    setOpen(true);
  };

  return { open, mounted, leaving, show, close, burst, motion, layer };
}
