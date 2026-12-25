import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

const prefersCalm = () => matchMedia(QUERY).matches;

function subscribe(onChange: () => void) {
  const media = matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * Whether motion near an element should take its calm variant: the adopter
 * asked for less motion, or an ancestor forces it with `data-calm`.
 * @param el the element about to move, if any
 * @returns true for the calm variant
 */
export function isCalm(el?: Element | null): boolean {
  if (typeof window === "undefined") return false;
  return prefersCalm() || Boolean(el?.closest("[data-calm]"));
}

/**
 * Reduced-motion preference as React state, for rendering choices.
 * @returns true while the adopter asks for less motion
 */
export function useCalm(): boolean {
  return useSyncExternalStore(subscribe, prefersCalm, () => false);
}
