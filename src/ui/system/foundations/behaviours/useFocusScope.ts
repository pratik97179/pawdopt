"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { tabbables } from "./tabbable";

type Options = Readonly<{
  /** where focus starts; the first tabbable element inside by default */
  initial?: () => HTMLElement | null | undefined;
  /** where focus goes when the scope closes */
  restore: () => HTMLElement | null | undefined;
}>;

/**
 * Moves focus into a container when it opens and back out when it closes.
 * Initial focus waits for the commit's layout work, so roving tabindex has
 * already chosen its entry item. On close, focus is restored only if it was
 * still inside or got lost with the removed content; a press that moved
 * focus elsewhere is respected.
 * @param container the element focus belongs to while active
 * @param active whether the scope is open
 * @param options initial and restore targets
 */
export function useFocusScope(
  container: RefObject<HTMLElement | null>,
  active: boolean,
  { initial, restore }: Options,
) {
  const latest = useRef({ initial, restore });
  useLayoutEffect(() => {
    latest.current = { initial, restore };
  });

  useEffect(() => {
    const box = container.current;
    if (!active || !box) return;
    const start = latest.current.initial?.() ?? tabbables(box)[0];
    start?.focus({ preventScroll: true });
    return () => {
      const at = document.activeElement;
      const lost = !at || at === document.body || box.contains(at);
      if (lost) latest.current.restore()?.focus({ preventScroll: true });
    };
  }, [active, container]);
}
