"use client";

import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { presets, type PresetName } from "./presets";
import { useMotionScope } from "./scope";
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
  const [mounted, setMounted] = useState(show);
  const { ref, element } = useSlot<HTMLElement>(children);
  const motion = useMotionScope();
  if (show && !mounted) setMounted(true);

  useLayoutEffect(() => {
    if (!show || !ref.current) return;
    ref.current.removeAttribute("data-presence");
    motion.play(ref.current, presets[enter]);
  }, [show, enter, motion, ref]);

  useEffect(() => {
    if (show || !mounted || !ref.current) return;
    let live = true;
    ref.current.setAttribute("data-presence", "leaving");
    void motion.run(ref.current, presets[exit]).then((done) => {
      if (live && done) setMounted(false);
    });
    return () => {
      live = false;
    };
  }, [show, mounted, exit, motion, ref]);

  return mounted ? element : null;
}
