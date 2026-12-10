"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { glide } from "./presets";
import { useMotionScope } from "./scope";
import { useSlot } from "./useSlot";

type Spot = Readonly<{ x: number; y: number }>;

/** Where layout puts an element in its offset parent, ignoring any glide. */
const spotOf = (el: HTMLElement): Spot => ({ x: el.offsetLeft, y: el.offsetTop });

/** How far a running glide still holds an element away from its spot. */
function drift(el: HTMLElement): Spot {
  const [x = "0", y = "0"] = getComputedStyle(el).translate.split(" ");
  return { x: parseFloat(x) || 0, y: parseFloat(y) || 0 };
}

const finite = (animation: Animation) =>
  animation.effect?.getTiming().iterations !== Infinity;

/**
 * Lets reflow move its child's items fluidly. When a neighbour springs to a
 * new size, items it pushes along a line already move with it; an item that
 * jumps (to another line, or back along one when a word wraps away) glides
 * there instead of teleporting. Watching starts on each render and runs while
 * anything inside is animating. Adds no DOM.
 *
 * The child is the items' offset parent (`position: relative`), and its
 * element children are the items, each transformable (not plain `inline`).
 * @param children a single element
 */
export function Flow({ children }: Readonly<{ children: ReactNode }>) {
  const { ref, element } = useSlot<HTMLElement>(children);
  const motion = useMotionScope();
  const spots = useRef(new WeakMap<Element, Spot>());
  const frame = useRef(0);

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const track = () => {
      for (const item of box.children) {
        if (!(item instanceof HTMLElement)) continue;
        const now = spotOf(item);
        const was = spots.current.get(item);
        spots.current.set(item, now);
        if (!was) continue;
        // A push from a growing neighbour moves a few px a frame; a line
        // change moves at least half the item's own height at once.
        const jump = Math.max(Math.abs(now.x - was.x), Math.abs(now.y - was.y));
        if (jump <= item.offsetHeight / 2) continue;
        const held = drift(item);
        motion.play(item, glide({ x: was.x + held.x - now.x, y: was.y + held.y - now.y }));
      }
      return box.getAnimations({ subtree: true }).some(finite);
    };
    const follow = () => {
      frame.current = track() ? requestAnimationFrame(follow) : 0;
    };
    cancelAnimationFrame(frame.current);
    follow();
  });

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    // A resize while idle re-flows without a cause worth animating.
    const resized = new ResizeObserver(() => {
      if (frame.current !== 0) return;
      for (const item of box.children) {
        if (item instanceof HTMLElement) spots.current.set(item, spotOf(item));
      }
    });
    resized.observe(box);
    return () => {
      resized.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [ref]);

  return element;
}
