"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

const MOVES: Record<string, (at: number, count: number) => number> = {
  ArrowRight: (at, count) => (at + 1) % count,
  ArrowDown: (at, count) => (at + 1) % count,
  ArrowLeft: (at, count) => (at - 1 + count) % count,
  ArrowUp: (at, count) => (at - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};

const enabled = (group: HTMLElement) =>
  [...group.children].filter(
    (el): el is HTMLElement =>
      el instanceof HTMLElement &&
      !el.matches(':disabled, [aria-disabled="true"]'),
  );

const chosen = (el: HTMLElement) =>
  el.matches('[aria-checked="true"], [aria-selected="true"]');

/**
 * Makes a group's element children one Tab stop (roving tabindex). Tab
 * enters on the item last focused, else the chosen one, else the first
 * enabled one; in a radiogroup the checked item always wins. Only the
 * entry item has `tabindex="0"`. Arrow keys move focus and
 * wrap at the ends; Home and End jump to the first and last. Disabled items
 * are skipped. Selection is left to the items, except in a radiogroup,
 * where an arrow move also clicks the item it lands on (the WAI radio
 * pattern: focus and selection move together).
 * @param group the element whose children are the items
 * @param active whether the group is mounted and interactive
 */
export function useRovingFocus(
  group: RefObject<HTMLElement | null>,
  active: boolean,
) {
  const last = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const box = group.current;
    if (!active || !box) return;
    const items = enabled(box);
    const remembered = items.find((el) => el === last.current);
    const checked = items.find(chosen);
    const entry =
      (box.getAttribute("role") === "radiogroup"
        ? (checked ?? remembered)
        : (remembered ?? checked)) ?? items[0];
    for (const el of box.children) {
      if (el instanceof HTMLElement) el.tabIndex = el === entry ? 0 : -1;
    }
  });

  useEffect(() => {
    const box = group.current;
    if (!active || !box) return;
    const onFocus = (event: FocusEvent) => {
      const item = event.target as HTMLElement;
      if (item.parentElement !== box) return;
      last.current = item;
      for (const el of box.children) {
        if (el instanceof HTMLElement) el.tabIndex = el === item ? 0 : -1;
      }
    };
    const onKey = (event: KeyboardEvent) => {
      const move = MOVES[event.key];
      if (!move) return;
      const items = enabled(box);
      if (items.length === 0) return;
      event.preventDefault();
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next = items[move(Math.max(0, at), items.length)]!;
      next.focus();
      if (box.getAttribute("role") === "radiogroup") next.click();
    };
    box.addEventListener("focusin", onFocus);
    box.addEventListener("keydown", onKey);
    return () => {
      box.removeEventListener("focusin", onFocus);
      box.removeEventListener("keydown", onKey);
    };
  }, [active, group]);
}
