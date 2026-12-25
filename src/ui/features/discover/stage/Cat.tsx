"use client";

import { useImperativeHandle, useRef, type PointerEvent, type Ref } from "react";
import { isCalm } from "@/ui/system/foundations/motion/calm";
import styles from "./Cat.module.css";
import { CatArt } from "./CatArt";
import { purr } from "./purr";
import { useCatLife } from "./useCatLife";

export type CatHandle = Readonly<{
  /** Shows the cat is happy, as after being fed. */
  please: () => void;
  /** Its face on screen. */
  face: () => Readonly<{ x: number; y: number }>;
}>;

/** How far the pointer moves over the fur for one stroke, in px. */
const STROKE_PX = 110;
const HEART_MS = 1300;

/**
 * The cat asleep on the cabinet. It wakes as the pointer comes near, and purrs and gives hearts
 * when stroked.
 * @param ref lets the toys please it
 */
export function Cat({ ref }: Readonly<{ ref?: Ref<CatHandle> }>) {
  const button = useRef<HTMLButtonElement>(null);
  const art = useRef<SVGSVGElement>(null);
  const stroked = useRef(-Infinity);
  const last = useRef<Readonly<{ x: number; y: number }> | null>(null);
  const rubbed = useRef(0);
  useCatLife(art, stroked);

  const face = () => {
    const box = art.current!.getBoundingClientRect();
    return { x: box.left + box.width * 0.29, y: box.top + box.height * 0.4 };
  };

  const love = (at: Readonly<{ x: number; y: number }>) => {
    stroked.current = performance.now();
    purr();
    const box = button.current!.getBoundingClientRect();
    const heart = document.createElement("img");
    heart.src = "/stickers/heart.webp";
    heart.alt = "";
    heart.className = styles.heart!;
    heart.style.left = `${at.x - box.left}px`;
    heart.style.top = `${at.y - box.top}px`;
    button.current!.append(heart);
    const drift = Math.random() * 50 - 25;
    heart.animate(
      [
        { opacity: 0, transform: "scale(.3)" },
        { opacity: 1, transform: "translateY(-22px)", offset: 0.3 },
        { opacity: 0, transform: `translate(${drift}px, -92px) rotate(${drift}deg) scale(.9)` },
      ],
      { duration: isCalm(heart) ? 1 : HEART_MS, easing: "ease-out" },
    ).onfinish = () => heart.remove();
  };

  const please = () => {
    const { x, y } = face();
    love({ x, y: y - 24 });
  };
  useImperativeHandle(ref, () => ({ please, face }));

  const onStroke = ({ clientX: x, clientY: y }: PointerEvent) => {
    if (last.current) rubbed.current += Math.hypot(x - last.current.x, y - last.current.y);
    last.current = { x, y };
    if (rubbed.current < STROKE_PX) return;
    rubbed.current = 0;
    love({ x, y });
  };

  return (
    <button
      ref={button}
      type="button"
      className={styles.cat}
      data-raises
      aria-label="Stroke the cat"
      onPointerMove={onStroke}
      onPointerLeave={() => {
        last.current = null;
        rubbed.current = 0;
      }}
      onClick={please}
    >
      <svg ref={art} className={styles.art} viewBox="0 0 360 290" data-mood="sleep" aria-hidden="true">
        <CatArt />
      </svg>
      <span className={styles.dreams} aria-hidden="true">
        <span>z</span>
        <span>z</span>
        <span>z</span>
      </span>
    </button>
  );
}
