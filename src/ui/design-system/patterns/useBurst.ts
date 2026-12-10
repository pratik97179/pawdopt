"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { gather, presets, scatter } from "@/ui/system/foundations/motion/presets";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";

const NAV: Record<string, (i: number, n: number) => number> = {
  ArrowRight: (i, n) => (i + 1) % n,
  ArrowDown: (i, n) => (i + 1) % n,
  ArrowLeft: (i, n) => (i - 1 + n) % n,
  ArrowUp: (i, n) => (i - 1 + n) % n,
  Home: () => 0,
  End: (_, n) => n - 1,
};

/**
 * Open state shared by the burst patterns: options spring out of a trigger over
 * a halo and are pulled back into it on close. Escape or Tab closes and returns
 * focus to the trigger; resizing or scrolling closes without moving focus.
 * @param trigger the element the options burst from
 * @param items container whose children are the options
 * @param fades elements that fade out while the options are pulled back
 * @returns whether it is open, whether it is closing (the trigger's stand-in
 *   settles back into its resting look meanwhile), show, close, `burst` to spring the options out
 *   once placed, the motion scope for extra entrances, and a keydown handler
 *   that moves focus between the options with arrows, Home and End
 */
export function useBurst(
  trigger: RefObject<HTMLElement | null>,
  items: RefObject<HTMLElement | null>,
  fades: readonly RefObject<HTMLElement | null>[],
) {
  const [open, setOpen] = useState(false);
  const busy = useRef(false);
  const [closing, setClosing] = useState(false);
  const motion = useMotionScope();

  const burst = (from: DOMRect) => {
    if (!items.current) return;
    void motion.stagger([...items.current.children], scatter(from), { step: "loose" });
  };

  const close = async (refocus = true) => {
    if (!items.current || !trigger.current || busy.current) return;
    busy.current = true;
    setClosing(true);
    const into = trigger.current.getBoundingClientRect();
    const done = await Promise.all([
      motion.stagger([...items.current.children], gather(into), { step: "tight" }),
      ...fades.flatMap((ref) => (ref.current ? [motion.run(ref.current, presets.fadeOut)] : [])),
    ]);
    busy.current = false;
    setClosing(false);
    if (!done.every(Boolean)) return;
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Tab") void close();
    };
    const away = () => void close(false);
    document.addEventListener("keydown", onKey);
    addEventListener("resize", away);
    addEventListener("scroll", away, { passive: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      removeEventListener("resize", away);
      removeEventListener("scroll", away);
    };
  });

  const move = (event: KeyboardEvent<HTMLElement>) => {
    const step = NAV[event.key];
    if (!step) return;
    event.preventDefault();
    const options = [...event.currentTarget.children] as HTMLElement[];
    const at = options.indexOf(document.activeElement as HTMLElement);
    options[step(Math.max(0, at), options.length)]?.focus();
  };

  return { open, closing, show: () => setOpen(true), close, burst, motion, move };
}
