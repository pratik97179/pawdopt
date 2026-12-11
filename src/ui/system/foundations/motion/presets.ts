import { blurs, distances, scales, turns } from "../tokens/tokens";
import type { Tempo } from "./timing";

/** Property groups an animation owns. One animation per element per channel. */
/** `place` is the `translate` property, kept apart from `transform` so a glide
 * never fights an entrance or a bump on the same element. */
export type Channel = "transform" | "place" | "opacity" | "clip" | "filter" | "layout";

/** A resolved motion: keyframes, token timing and the channels it takes. */
export type MotionSpec = Readonly<{
  keyframes: Keyframe[];
  tempo: Tempo;
  channels: readonly Channel[];
  fill?: FillMode;
}>;

/**
 * Motion described as data. Returns the calm variant when `calm` is true, or
 * null when there is nothing to play.
 */
export type Preset = (el: HTMLElement, calm: boolean) => MotionSpec | null;

const fade = (to: 0 | 1, tempo: Tempo): MotionSpec => ({
  keyframes: [{ opacity: 1 - to }, { opacity: to }],
  tempo,
  channels: ["opacity"],
  fill: to ? "backwards" : "forwards",
});

const appear = fade(1, { spring: "snappy" });
const vanish = fade(0, { spring: "snappy" });

/**
 * Where an edge-anchored surface rests off screen: its `--slide-from`
 * transform, which its stylesheet sets per layout (a side or bottom edge).
 */
const edgeOf = (el: HTMLElement) =>
  getComputedStyle(el).getPropertyValue("--slide-from").trim() || "translateY(100%)";

/** Presets that need nothing but the element. */
export const presets = {
  fadeIn: () => appear,
  fadeOut: () => fade(0, { spring: "gentle" }),
  rise: (_, calm) =>
    calm
      ? appear
      : {
          keyframes: [
            { opacity: 0, transform: `translateY(${distances.shift})`, filter: `blur(${blurs.soft})` },
            { opacity: 1, transform: "none", filter: "none" },
          ],
          tempo: { spring: "liquid" },
          channels: ["transform", "opacity", "filter"],
          fill: "backwards",
        },
  descend: (_, calm) =>
    calm
      ? appear
      : {
          keyframes: [
            { opacity: 0, transform: `translateY(calc(-1 * ${distances.shift}))` },
            { opacity: 1, transform: "none" },
          ],
          tempo: { spring: "liquid" },
          channels: ["transform", "opacity"],
          fill: "backwards",
        },
  sink: (_, calm) =>
    calm
      ? vanish
      : {
          keyframes: [
            { opacity: 1, transform: "none", filter: "none" },
            {
              opacity: 0,
              transform: `translateY(calc(-1 * ${distances.nudge})) scale(${scales.settle})`,
              filter: `blur(${blurs.soft})`,
            },
          ],
          tempo: { spring: "snappy" },
          channels: ["transform", "opacity", "filter"],
          fill: "forwards",
        },
  pop: (_, calm) =>
    calm
      ? appear
      : {
          keyframes: [
            { opacity: 0, transform: `scale(${scales.pop})` },
            { opacity: 1, transform: "none" },
          ],
          tempo: { spring: "elastic" },
          channels: ["transform", "opacity"],
        },
  bump: (_, calm) =>
    calm
      ? null
      : {
          keyframes: [
            { transform: `scale(${scales.bump}) rotate(${turns.tilt})` },
            { transform: "none" },
          ],
          tempo: { spring: "elastic" },
          channels: ["transform"],
        },
  zoomIn: (_, calm) =>
    calm
      ? appear
      : {
          keyframes: [
            { opacity: 0, transform: `translateY(${distances.shift}) scale(${scales.enter})` },
            { opacity: 1, transform: "none" },
          ],
          tempo: { spring: "liquid" },
          channels: ["transform", "opacity"],
          fill: "backwards",
        },
  zoomOut: (_, calm) =>
    calm
      ? fade(0, { spring: "gentle" })
      : {
          keyframes: [
            { opacity: 1, transform: "none" },
            { opacity: 0, transform: `scale(${scales.enter})` },
          ],
          tempo: { spring: "gentle" },
          channels: ["transform", "opacity"],
          fill: "forwards",
        },
  slideIn: (el, calm) =>
    calm
      ? appear
      : {
          keyframes: [
            { transform: el.style.transform || edgeOf(el) },
            { transform: "none" },
          ],
          tempo: { spring: "liquid" },
          channels: ["transform"],
          fill: "backwards",
        },
  slideOut: (el, calm) =>
    calm
      ? fade(0, { spring: "gentle" })
      : {
          keyframes: [
            { transform: el.style.transform || "none" },
            { transform: edgeOf(el) },
          ],
          tempo: { spring: "gentle" },
          channels: ["transform"],
          fill: "forwards",
        },
} satisfies Record<string, Preset>;

export type PresetName = keyof typeof presets;

/** Transform that puts an element's centre on a point's centre, shrunk to a seed. */
function atPoint(el: Element, origin: DOMRect): string {
  const box = el.getBoundingClientRect();
  const x = origin.left + origin.width / 2 - (box.left + box.width / 2);
  const y = origin.top + origin.height / 2 - (box.top + box.height / 2);
  return `translate(${x}px, ${y}px) scale(${scales.seed})`;
}

/**
 * Springs an item out of a point, for options bursting from their trigger.
 * @param origin the trigger's box
 */
export const scatter =
  (origin: DOMRect): Preset =>
  (el, calm) =>
    calm
      ? appear
      : {
          keyframes: [
            { opacity: 0, transform: atPoint(el, origin) },
            { opacity: 1, transform: "none" },
          ],
          tempo: { spring: "elastic" },
          channels: ["transform", "opacity"],
          fill: "backwards",
        };

/**
 * Pulls an item back into a point, settling without a wobble since it leaves.
 * @param origin the trigger's box
 */
export const gather =
  (origin: DOMRect): Preset =>
  (el, calm) =>
    calm
      ? vanish
      : {
          keyframes: [
            { opacity: 1, transform: "none" },
            { opacity: 0, transform: atPoint(el, origin) },
          ],
          tempo: { spring: "gentle" },
          channels: ["transform", "opacity"],
          fill: "forwards",
        };

/** Clip that cuts an element down to another box, as a pill. */
function clipTo(el: Element, origin: DOMRect): string {
  const box = el.getBoundingClientRect();
  return `inset(${origin.top - box.top}px ${box.right - origin.right}px ${box.bottom - origin.bottom}px ${origin.left - box.left}px round ${origin.height / 2}px)`;
}

/** The element's own shape as a clip, so the end state matches its corners. */
const ownClip = (el: Element) => `inset(0 round ${getComputedStyle(el).borderRadius})`;

/**
 * Grows an element out of a smaller box (a card out of its pill).
 * Clip repaints on the main thread: keep it to one element.
 * @param origin the box it grows from
 */
export const growFrom =
  (origin: DOMRect): Preset =>
  (el, calm) =>
    calm
      ? appear
      : {
          keyframes: [{ clipPath: clipTo(el, origin) }, { clipPath: ownClip(el) }],
          tempo: { spring: "liquid" },
          channels: ["clip"],
        };

/**
 * Shrinks an element back into a smaller box. The user follows it there.
 * @param origin the box it shrinks into
 */
export const shrinkInto =
  (origin: DOMRect): Preset =>
  (el, calm) =>
    calm
      ? vanish
      : {
          keyframes: [{ clipPath: ownClip(el) }, { clipPath: clipTo(el, origin) }],
          tempo: { spring: "gentle" },
          channels: ["clip"],
          fill: "forwards",
        };

/**
 * Springs an element from an old size to its current one, overshoot included,
 * so it stretches into shape. Real layout: neighbours are pushed as it grows,
 * and a surrounding `Flow` glides any that jump to another line. Content must
 * not wrap on the resizing axis (`nowrap` plus clipping), so it never reflows.
 * @param from the size before the change, in px
 */
export const resize =
  (from: Readonly<{ width: number; height: number }>): Preset =>
  (el, calm) => {
    const to = { width: el.offsetWidth, height: el.offsetHeight };
    const axes = (["width", "height"] as const).filter((axis) => from[axis] !== to[axis]);
    if (calm || axes.length === 0) return null;
    const size = (box: typeof to) =>
      Object.fromEntries(axes.map((axis) => [axis, `${box[axis]}px`]));
    return {
      keyframes: [size(from), size(to)],
      tempo: { spring: "liquid" },
      channels: ["layout"],
    };
  };

/**
 * Glides an element from where it was drawn to where layout now puts it.
 * @param offset how far its old place is from its new one, in px
 */
export const glide =
  (offset: Readonly<{ x: number; y: number }>): Preset =>
  (_, calm) =>
    calm
      ? null
      : {
          keyframes: [{ translate: `${offset.x}px ${offset.y}px` }, { translate: "0px 0px" }],
          tempo: { spring: "liquid" },
          channels: ["place"],
        };
