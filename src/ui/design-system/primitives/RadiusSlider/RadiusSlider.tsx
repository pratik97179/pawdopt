"use client";

import {
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { MAX_RADIUS_KM } from "@/domain/matching/criteria";
import styles from "./RadiusSlider.module.css";

const TICKS = [5, 10, 15, 20, 25];
const KEY_STEPS: Readonly<Record<string, number>> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
  PageUp: 5,
  PageDown: -5,
};

const clamp = (km: number) => Math.min(MAX_RADIUS_KM, Math.max(0, km));
const share = (km: number) => km / MAX_RADIUS_KM;

/**
 * 0–30 km slider. The thumb follows the pointer 1:1 and stretches with drag
 * speed; releasing springs it to the nearest kilometre.
 * @param value radius in kilometres
 * @param onInput called with each whole kilometre while dragging
 * @param onCommit called once the adopter lets go or presses a key
 */
export function RadiusSlider({
  value,
  onInput,
  onCommit,
}: Readonly<{
  value: number;
  onInput: (km: number) => void;
  onCommit: (km: number) => void;
}>) {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; t: number } | null>(null);

  const kmAt = (clientX: number) => {
    const box = track.current!.getBoundingClientRect();
    return clamp(((clientX - box.left) / box.width) * MAX_RADIUS_KM);
  };

  const follow = (km: number, speed: number) => {
    track.current!.style.setProperty("--drag", String(share(km)));
    const stretch = Math.min(0.6, speed * 0.5);
    thumb.current!.style.transform = `scaleX(${1 + stretch}) scaleY(${1 - Math.min(0.2, speed * 0.15)})`;
  };

  const release = () => {
    drag.current = null;
    track.current!.removeAttribute("data-dragging");
    thumb.current!.style.removeProperty("transform");
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.setAttribute("data-dragging", "");
    drag.current = { x: event.clientX, t: performance.now() };
    const km = kmAt(event.clientX);
    follow(km, 0);
    onInput(Math.round(km));
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const last = drag.current;
    if (!last) return;
    const now = performance.now();
    const speed = Math.abs(event.clientX - last.x) / Math.max(1, now - last.t);
    drag.current = { x: event.clientX, t: now };
    const km = kmAt(event.clientX);
    follow(km, speed);
    onInput(Math.round(km));
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const km = Math.round(kmAt(event.clientX));
    release();
    onCommit(km);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = KEY_STEPS[event.key];
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? MAX_RADIUS_KM
          : step === undefined
            ? null
            : clamp(value + step);
    if (next === null) return;
    event.preventDefault();
    if (next !== value) onCommit(next);
  };

  return (
    <div className={styles.slide}>
      <div
        ref={track}
        className={styles.track}
        role="slider"
        tabIndex={0}
        aria-label="Distance"
        aria-valuemin={0}
        aria-valuemax={MAX_RADIUS_KM}
        aria-valuenow={value}
        aria-valuetext={`${value} km`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={release}
        onKeyDown={onKeyDown}
        style={{ "--at": share(value) } as CSSProperties}
      >
        <span className={styles.fill} />
        {TICKS.map((km) => (
          <span
            key={km}
            className={styles.tick}
            data-under={km < value || undefined}
            style={{ left: `${share(km) * 100}%` }}
          />
        ))}
        <span ref={thumb} className={styles.thumb} />
      </div>
      <div className={styles.ends} aria-hidden="true">
        <span>0 km</span>
        <span>15 km</span>
        <span>{MAX_RADIUS_KM} km</span>
      </div>
    </div>
  );
}
