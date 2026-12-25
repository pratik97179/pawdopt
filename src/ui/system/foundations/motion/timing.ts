import { supports } from "../platform";
import { springs, stagger, type Spring } from "../tokens/tokens";

/** How a motion runs: always a spring token, so every motion bounces the same way. */
export type Tempo = Readonly<{ spring: Spring }>;

export type StaggerStep = Exclude<keyof typeof stagger, "cap">;

/**
 * Resolves a tempo to Web Animations timing: the spring's compiled `linear()`
 * curve, or its cubic-bezier fallback where `linear()` is missing.
 * @param tempo the spring token
 * @returns duration in ms and an easing string
 */
export function timing(tempo: Tempo): { duration: number; easing: string } {
  const spring = springs[tempo.spring];
  return {
    duration: spring.duration,
    easing: supports("linearEasing") ? spring.easing : spring.fallback,
  };
}

/**
 * Delay for one item of a staggered group. The whole group never spreads
 * past the `cap` token, so long lists don't drag.
 * @param index the item's place in the group
 * @param count how many items the group has
 * @param step the stagger token
 * @returns delay in ms
 */
export function staggerDelay(index: number, count: number, step: StaggerStep): number {
  const each = count > 1 ? Math.min(stagger[step], stagger.cap / (count - 1)) : 0;
  return index * each;
}
