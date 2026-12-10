"use client";

import { useLayoutEffect, type ReactNode } from "react";
import { presets, type PresetName } from "./presets";
import { useMotionScope } from "./scope";
import { usePresence } from "./usePresence";
import { useSlot } from "./useSlot";

/**
 * Mounts its child with an enter motion and keeps it mounted until the exit
 * motion ends. Showing again mid-exit retargets from where it is. The child
 * gets `data-presence="leaving"` while it exits. Adds no DOM.
 * @param show whether the child should be present
 * @param enter preset played when it appears
 * @param exit preset played before it unmounts
 * @param children a single element
 */
export function Presence({
  show,
  enter = "fadeIn",
  exit = "fadeOut",
  children,
}: Readonly<{
  show: boolean;
  enter?: PresetName;
  exit?: PresetName;
  children: ReactNode;
}>) {
  const { ref, element } = useSlot<HTMLElement>(children);
  const motion = useMotionScope();
  const { mounted } = usePresence(show, () =>
    ref.current ? motion.run(ref.current, presets[exit]) : Promise.resolve(),
  );

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (show) {
      el.removeAttribute("data-presence");
      motion.play(el, presets[enter]);
    } else {
      el.setAttribute("data-presence", "leaving");
    }
  }, [show, enter, motion, ref]);

  return mounted ? element : null;
}
