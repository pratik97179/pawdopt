import { useEffect, useMemo, useRef } from "react";
import { animate, settled } from "./engine";
import type { Preset } from "./presets";
import { staggerDelay, type StaggerStep } from "./timing";

type PlayOptions = Readonly<{ delay?: number }>;
type StaggerOptions = Readonly<{ step?: StaggerStep; delay?: number }>;

/** Plays motion and cancels all of it at once. */
export type MotionScope = Readonly<{
  /** Starts a preset; fire and forget. */
  play: (el: HTMLElement, preset: Preset, options?: PlayOptions) => void;
  /** Plays a preset and resolves true when it finished, false if cut short. */
  run: (el: HTMLElement, preset: Preset, options?: PlayOptions) => Promise<boolean>;
  /** Plays a preset across items in order; resolves true when all finished. */
  stagger: (
    els: readonly Element[],
    preset: Preset,
    options?: StaggerOptions,
  ) => Promise<boolean>;
  /** Cancels everything this scope started. */
  cancel: () => void;
}>;

/**
 * Creates a motion scope for code outside React, such as the splash.
 * @returns a scope; call `cancel` when its owner goes away
 */
export function createScope(): MotionScope {
  const controller = new AbortController();
  const run = (el: HTMLElement, preset: Preset, { delay }: PlayOptions = {}) => {
    const animation = animate(el, preset, { delay, signal: controller.signal });
    return animation ? settled(animation) : Promise.resolve(!controller.signal.aborted);
  };
  return {
    play: (el, preset, options) => void run(el, preset, options),
    run,
    stagger: async (els, preset, { step = "tight", delay = 0 } = {}) => {
      const done = await Promise.all(
        els.map((el, i) =>
          run(el as HTMLElement, preset, { delay: delay + staggerDelay(i, els.length, step) }),
        ),
      );
      return done.every(Boolean);
    },
    cancel: () => controller.abort(),
  };
}

/**
 * A motion scope tied to a component: everything it started is cancelled on
 * unmount, so no animation resolves after the component is gone.
 * @returns a stable scope
 */
export function useMotionScope(): MotionScope {
  const current = useRef<MotionScope | null>(null);
  useEffect(
    () => () => {
      current.current?.cancel();
      current.current = null;
    },
    [],
  );
  return useMemo(() => {
    const scope = () => (current.current ??= createScope());
    return {
      play: (...args) => scope().play(...args),
      run: (...args) => scope().run(...args),
      stagger: (...args) => scope().stagger(...args),
      cancel: () => scope().cancel(),
    };
  }, []);
}
