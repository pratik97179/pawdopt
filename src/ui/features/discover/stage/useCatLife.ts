"use client";

import { useEffect, type RefObject } from "react";
import { isCalm } from "@/ui/system/foundations/motion/calm";

type Mood = "sleep" | "awake" | "glad";

/** How near the pointer has to come to wake it, in the drawing's own units. */
const NOTICES = 640;
const STAYS_UP_MS = 7000;
const STAYS_GLAD_MS = 1500;
const BLINK_MS = 130;
const SLEEPING = { x: 98, y: 130, r: -5 };
/** Between its eyes, as a share of the drawing. */
const FACE = { x: 0.29, y: 0.42 };

const midpoint = (a: readonly number[], b: readonly number[]) => [
  (a[0]! + b[0]!) / 2,
  (a[1]! + b[1]!) / 2,
];

/** The tail's outline and its pale tip, swung to one side. */
function tailAt(swing: number) {
  const a = [300 + swing * 0.55, 216];
  const b = [284 + swing, 232];
  const c = [288 + swing * 1.35, 252];
  const d = [262 + swing * 1.6, 246 - Math.abs(swing) * 0.35];
  const [ab, bc, cd] = [midpoint(a, b), midpoint(b, c), midpoint(c, d)];
  const y = midpoint(bc, cd);
  const z = midpoint(midpoint(ab, bc), y);
  return {
    tail: `M306 158C332 168 ${318 + swing * 0.25} 200 ${a}C${b} ${c} ${d}`,
    tip: `M${z}C${y} ${cd} ${d}`,
  };
}

/**
 * Brings the cat to life: it sleeps until the pointer comes near, then follows it with its head
 * and eyes, and shuts them when stroked. It holds still while out of sight, and for anyone who
 * asked for less motion.
 * @param cat the drawing, whose moving parts carry `data-part`
 * @param stroked when it was last stroked, as a `performance.now()` time
 */
export function useCatLife(
  cat: RefObject<SVGSVGElement | null>,
  stroked: RefObject<number>,
) {
  useEffect(() => {
    const art = cat.current!;
    const calm = isCalm(art);
    const parts = (name: string) => art.querySelectorAll(`[data-part="${name}"]`);
    const [heads, bodies, tails, tips, pupils] = [
      parts("head"), parts("body"), parts("tail"), parts("tip"), parts("pupil"),
    ];
    const set = (list: NodeListOf<Element>, name: string, value: string) =>
      list.forEach((part) => part.setAttribute(name, value));

    let look: Readonly<{ x: number; y: number }> | null = null;
    let noticed = -Infinity;
    let mood: Mood = "sleep";
    let blinkAt = 3000;
    let wag = 0;
    let reach = 3;
    let request = 0;
    const head = { ...SLEEPING };
    const eyes = { x: 0, y: 0 };

    const onMove = (event: PointerEvent) => {
      const box = art.getBoundingClientRect();
      if (!box.width) return;
      const scale = 360 / box.width;
      look = {
        x: (event.clientX - box.left - box.width * FACE.x) * scale,
        y: (event.clientY - box.top - box.height * FACE.y) * scale,
      };
      noticed = performance.now();
    };

    const pose = (time: number) => {
      const far = look ? Math.hypot(look.x, look.y) || 1 : Infinity;
      if (time - stroked.current < STAYS_GLAD_MS) mood = "glad";
      else if (time - noticed < STAYS_UP_MS && (far < NOTICES || mood !== "sleep")) mood = "awake";
      else mood = "sleep";
      art.dataset.mood = mood;

      if (mood === "glad") {
        return { to: { x: 104, y: 114, r: calm ? 0 : Math.sin(time / 170) * 5 }, gaze: { x: 0, y: 0 } };
      }
      if (mood === "sleep" || !look) return { to: SLEEPING, gaze: { x: 0, y: 0 } };
      const strength = Math.min(1, far / 200);
      const [x, y] = [(look.x / far) * strength, (look.y / far) * strength];
      return {
        to: { x: 104 + x * 6, y: 110 + y * 5, r: Math.max(-9, Math.min(9, look.x / 86)) },
        gaze: { x: x * 4.6, y: y * 3.6 },
      };
    };

    const frame = (time: number) => {
      const { to, gaze } = pose(time);
      const ease = calm ? 1 : 0.11;
      head.x += (to.x - head.x) * ease;
      head.y += (to.y - head.y) * ease;
      head.r += (to.r - head.r) * ease;
      eyes.x += (gaze.x - eyes.x) * ease * 2;
      eyes.y += (gaze.y - eyes.y) * ease * 2;
      set(heads, "transform", `translate(${head.x} ${head.y}) rotate(${head.r})`);
      set(pupils, "transform", `translate(${eyes.x} ${eyes.y})`);
      if (!calm) {
        const breath = 1 + Math.sin(time / (mood === "sleep" ? 900 : 520)) * 0.014;
        set(bodies, "transform", `translate(0 ${174 * (1 - breath)}) scale(1 ${breath})`);
        const [far, pace] = { sleep: [3, 1500], awake: [10, 620], glad: [17, 330] }[mood] as [number, number];
        reach += (far - reach) * 0.05;
        wag += 16 / pace;
        if (time > blinkAt) {
          art.dataset.blink = "";
          setTimeout(() => delete art.dataset.blink, BLINK_MS);
          blinkAt = time + 2600 + Math.random() * 2600;
        }
      }
      const { tail, tip } = tailAt(Math.sin(wag) * reach);
      set(tails, "d", tail);
      set(tips, "d", tip);
      request = requestAnimationFrame(frame);
    };

    const sight = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      if (entry?.isIntersecting) request = requestAnimationFrame(frame);
    });
    sight.observe(art);
    addEventListener("pointermove", onMove, { passive: true });
    return () => {
      sight.disconnect();
      cancelAnimationFrame(request);
      removeEventListener("pointermove", onMove);
    };
  }, [cat, stroked]);
}
