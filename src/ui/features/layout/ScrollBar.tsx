"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import styles from "./ScrollBar.module.css";

type Metrics = Readonly<{ top: number; size: number }>;

/** Thumb position and length as fractions of the track, or null when nothing scrolls. */
function measure(): Metrics | null {
  const doc = document.documentElement;
  const range = doc.scrollHeight - window.innerHeight;
  if (range <= 1) return null;
  const size = window.innerHeight / doc.scrollHeight;
  return { size, top: (window.scrollY / range) * (1 - size) };
}

/**
 * Floating page scrollbar that replaces the hidden native one: an always-visible hairline
 * track with a small pill thumb that can be dragged. Renders nothing on pages that fit the viewport. Wheel, touch and keyboard
 * scrolling stay native, so the bar is hidden from assistive technology.
 */
export function ScrollBar() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const drag = useRef<{ y: number; scroll: number } | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = measure();
        setMetrics((last) =>
          last?.top === next?.top && last?.size === next?.size ? last : next,
        );
      });
    };
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    // A one-screen page keeps its height even when what it holds runs past it.
    const swaps = new MutationObserver(update);
    swaps.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      swaps.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!metrics) return null;

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { y: event.clientY, scroll: window.scrollY };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const track = event.currentTarget.parentElement!.clientHeight;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const delta =
      (event.clientY - drag.current.y) / (track * (1 - metrics.size));
    window.scrollTo({ top: drag.current.scroll + delta * range });
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  return (
    <div className={styles.track} aria-hidden>
      <div
        className={styles.thumb}
        style={{
          top: `${metrics.top * 100}%`,
          height: `${metrics.size * 100}%`,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />
    </div>
  );
}
