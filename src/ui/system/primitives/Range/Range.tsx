"use client";

import {
  useRef,
  type ChangeEvent,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { isCalm } from "../../foundations/motion/calm";
import { useControllable } from "../../foundations/useControllable";
import styles from "./Range.module.css";

const STRETCH_PER_SPEED = 0.5;
const STRETCH_MAX = 0.6;
const SQUASH_PER_SPEED = 0.15;
const SQUASH_MAX = 0.2;

type RangeProps = Readonly<{
  label: string;
  min: number;
  max: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
  format?: (value: number) => string;
  marks?: readonly number[];
  labels?: readonly number[];
  disabled?: boolean;
  name?: string;
}>;

/**
 * Stretchy slider. A native `<input type="range">` underneath carries the
 * keyboard, form and assistive-tech behaviour; the drawn track on top
 * follows the pointer 1:1, stretches the thumb with drag speed and springs
 * to the nearest step on release.
 * @param label accessible name
 * @param value controlled value; pair with onValueChange
 * @param defaultValue starting value when uncontrolled; min by default
 * @param onValueChange every step while dragging, and each key press
 * @param onValueCommit once on release, and each key press
 * @param format turns a value into words for aria-valuetext and labels
 * @param marks values that get a tick on the track
 * @param labels values written under the track
 */
export function Range({
  label,
  min,
  max,
  step = 1,
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  format = String,
  marks = [],
  labels = [],
  disabled = false,
  name,
}: RangeProps) {
  const [current, setCurrent] = useControllable({
    value,
    defaultValue: defaultValue ?? min,
    onChange: onValueChange,
  });
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; t: number } | null>(null);

  const share = (at: number) => (at - min) / (max - min);
  const snap = (raw: number) =>
    Math.min(max, Math.max(min, min + Math.round((raw - min) / step) * step));

  const rawAt = (clientX: number) => {
    const box = track.current!.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
    return min + ratio * (max - min);
  };

  const follow = (raw: number, speed: number) => {
    track.current!.style.setProperty("--drag", String(share(raw)));
    if (isCalm(track.current)) return;
    const stretch = Math.min(STRETCH_MAX, speed * STRETCH_PER_SPEED);
    const squash = Math.min(SQUASH_MAX, speed * SQUASH_PER_SPEED);
    thumb.current!.style.transform = `scaleX(${1 + stretch}) scaleY(${1 - squash})`;
  };

  const release = () => {
    drag.current = null;
    track.current!.removeAttribute("data-dragging");
    thumb.current!.style.removeProperty("transform");
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    // The track takes the press, so the browser's own mousedown would
    // otherwise move focus off the input the keyboard needs.
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.setAttribute("data-dragging", "");
    input.current!.focus({ preventScroll: true });
    drag.current = { x: event.clientX, t: performance.now() };
    const raw = rawAt(event.clientX);
    follow(raw, 0);
    setCurrent(snap(raw));
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const last = drag.current;
    if (!last) return;
    const now = performance.now();
    const speed = Math.abs(event.clientX - last.x) / Math.max(1, now - last.t);
    drag.current = { x: event.clientX, t: now };
    const raw = rawAt(event.clientX);
    follow(raw, speed);
    setCurrent(snap(raw));
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const next = snap(rawAt(event.clientX));
    release();
    setCurrent(next);
    onValueCommit?.(next);
  };

  const onKeyedChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (drag.current) return;
    const next = Number(event.target.value);
    setCurrent(next);
    onValueCommit?.(next);
  };

  return (
    <div className={styles.range} data-disabled={disabled || undefined}>
      <div
        ref={track}
        className={styles.track}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={release}
        style={{ "--at": share(current) } as CSSProperties}
      >
        <span className={styles.fill} />
        {marks.map((at) => (
          <span
            key={at}
            className={styles.mark}
            data-under={at < current || undefined}
            style={{ "--mark": share(at) } as CSSProperties}
          />
        ))}
        <span ref={thumb} className={styles.thumb} />
        <input
          ref={input}
          type="range"
          className={styles.input}
          name={name}
          min={min}
          max={max}
          step={step}
          value={current}
          disabled={disabled}
          aria-label={label}
          aria-valuetext={format(current)}
          onChange={onKeyedChange}
        />
      </div>
      {labels.length > 0 && (
        <div className={styles.labels} aria-hidden="true">
          {labels.map((at) => (
            <span key={at} style={{ "--mark": share(at) } as CSSProperties}>
              {format(at)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
