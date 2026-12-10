"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { stop } from "./engine";
import { resize } from "./presets";
import { useMotionScope } from "./scope";
import { useSlot } from "./useSlot";

type Size = { width: number; height: number };

/**
 * Springs its child from its previous size to its new one whenever `on`
 * changes, for content that reflows (a word swapping, a panel changing mode).
 * Re-triggering mid-flight continues from the current size. Adds no DOM.
 * @param on the value whose change resizes the child
 * @param children a single element
 */
export function Morph({ on, children }: Readonly<{ on: unknown; children: ReactNode }>) {
  const { ref, element } = useSlot<HTMLElement>(children);
  const motion = useMotionScope();
  const last = useRef<{ on: unknown; size: Size } | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const changed = last.current !== null && last.current.on !== on;
    const midFlight = changed ? { width: el.offsetWidth, height: el.offsetHeight } : null;
    const moving = changed && stop(el, "layout");
    const size = { width: el.offsetWidth, height: el.offsetHeight };
    if (changed) motion.play(el, resize(moving && midFlight ? midFlight : last.current!.size));
    last.current = { on, size };
  });

  return element;
}
