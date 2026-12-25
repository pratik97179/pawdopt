import { isCalm } from "./calm";
import type { Channel, Preset } from "./presets";
import { timing } from "./timing";

const owners = new WeakMap<Element, Map<Channel, Animation>>();

const kebab = (prop: string) => prop.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Properties an animation writes, as CSS names. */
const propertiesOf = (keyframes: Keyframe[]) => [
  ...new Set(
    keyframes.flatMap((frame) =>
      Object.keys(frame).filter((key) => !["offset", "easing", "composite"].includes(key)),
    ),
  ),
].map(kebab);

/**
 * Takes over the channels from whatever animation holds them. The old one's
 * current values are committed first, so the new one starts where the
 * element visibly is.
 * @returns properties left inline by the commit, to clear when the new one ends
 */
function takeOver(el: Element, channels: readonly Channel[]): string[] {
  const held = owners.get(el);
  if (!held) return [];
  const previous = new Set(channels.flatMap((ch) => held.get(ch) ?? []));
  const committed: string[] = [];
  for (const old of previous) {
    try {
      old.commitStyles();
      committed.push(...propertiesOf((old.effect as KeyframeEffect).getKeyframes()));
    } catch {
      // Not rendered: nothing to commit.
    }
    old.cancel();
  }
  return committed;
}

/**
 * Resolves once an animation ends.
 * @returns true when it finished, false when it was cancelled
 */
export const settled = (animation: Animation) =>
  animation.finished.then(
    () => true,
    () => false,
  );

/**
 * Plays a preset on an element as the single owner of its channels.
 * @param el the element to move
 * @param preset what to play; it picks its calm variant itself
 * @param options delay in ms, and a signal that cancels it
 * @returns the animation, or null when the preset has nothing to play
 */
export function animate(
  el: HTMLElement,
  preset: Preset,
  { delay = 0, signal }: Readonly<{ delay?: number; signal?: AbortSignal }> = {},
): Animation | null {
  if (signal?.aborted) return null;
  const spec = preset(el, isCalm(el));
  if (!spec) return null;
  const committed = takeOver(el, spec.channels);
  const animation = el.animate(spec.keyframes, {
    ...timing(spec.tempo),
    delay,
    fill: spec.fill ?? "none",
  });
  const held = owners.get(el) ?? new Map<Channel, Animation>();
  owners.set(el, held);
  spec.channels.forEach((ch) => held.set(ch, animation));
  const holdsEnd = spec.fill === "forwards" || spec.fill === "both";
  void settled(animation).then((finished) => {
    spec.channels.forEach((ch) => held.get(ch) === animation && held.delete(ch));
    if (finished && !holdsEnd) {
      committed.forEach((prop) => (el as HTMLElement).style.removeProperty(prop));
    }
  });
  signal?.addEventListener("abort", () => animation.cancel(), { once: true });
  return animation;
}

/**
 * Stops whatever holds a channel without committing it, so the element
 * returns to its natural styles at once. Used before measuring.
 * @returns true when something was stopped
 */
export function stop(el: Element, channel: Channel): boolean {
  const animation = owners.get(el)?.get(channel);
  animation?.cancel();
  return Boolean(animation);
}
