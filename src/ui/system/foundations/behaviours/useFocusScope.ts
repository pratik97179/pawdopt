"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { tabbables } from "./tabbable";

type Options = Readonly<{
  /** where focus starts; the first tabbable element inside by default */
  initial?: () => HTMLElement | null | undefined;
  /** where focus goes when the scope closes */
  restore: () => HTMLElement | null | undefined;
  /** Tab and Shift+Tab wrap inside the container instead of leaving it */
  trap?: boolean;
}>;

/**
 * Moves focus into a container when it opens and back out when it closes.
 * Initial focus waits for the commit's layout work, so roving tabindex has
 * already chosen its entry item. On close, focus is restored only if it was
 * still inside or got lost with the removed content; a press that moved
 * focus elsewhere is respected. With `trap`, Tab cycles through the
 * container's tabbable elements, the modal contract.
 * @param container the element focus belongs to while active
 * @param active whether the scope is open
 * @param options initial and restore targets, and whether Tab is trapped
 */
export function useFocusScope(
  container: RefObject<HTMLElement | null>,
  active: boolean,
  { initial, restore, trap = false }: Options,
) {
  const latest = useRef({ initial, restore });
  useLayoutEffect(() => {
    latest.current = { initial, restore };
  });

  useEffect(() => {
    const box = container.current;
    if (!active || !box) return;
    const start = latest.current.initial?.() ?? tabbables(box)[0] ?? box;
    start.focus({ preventScroll: true });
    return () => {
      const at = document.activeElement;
      const lost = !at || at === document.body || box.contains(at);
      if (lost) latest.current.restore()?.focus({ preventScroll: true });
    };
  }, [active, container]);

  useEffect(() => {
    const box = container.current;
    if (!active || !trap || !box) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = tabbables(box);
      const first = items[0];
      const last = items.at(-1);
      const at = document.activeElement;
      const wrapTo = event.shiftKey
        ? (at === first || !box.contains(at)) && last
        : (at === last || !box.contains(at)) && first;
      if (!wrapTo && items.length > 0) return;
      event.preventDefault();
      (wrapTo || box).focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, trap, container]);
}
