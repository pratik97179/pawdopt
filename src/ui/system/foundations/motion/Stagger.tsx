"use client";

import { useLayoutEffect, type ReactNode } from "react";
import { presets, type PresetName } from "./presets";
import { useMotionScope } from "./scope";
import type { StaggerStep } from "./timing";
import { useSlot } from "./useSlot";

/**
 * Plays one entrance across the items of its child container, in order.
 * Replays when `on` changes. Adds no DOM: `<Stagger><ul>…</ul></Stagger>`.
 * @param preset the entrance each item plays
 * @param step the stagger token between items
 * @param on a value whose change replays the entrance
 * @param children a single container element
 */
export function Stagger({
  preset = "rise",
  step = "tight",
  on,
  children,
}: Readonly<{
  preset?: PresetName;
  step?: StaggerStep;
  on?: unknown;
  children: ReactNode;
}>) {
  const { ref, element } = useSlot<HTMLElement>(children);
  const motion = useMotionScope();

  useLayoutEffect(() => {
    void motion.stagger([...(ref.current?.children ?? [])], presets[preset], { step });
  }, [on, preset, step, motion, ref]);

  return element;
}
