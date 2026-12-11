"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { presets } from "@/ui/system/foundations/motion/presets";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";
import { usePresence } from "@/ui/system/foundations/motion/usePresence";
import { IconAction } from "../../primitives/IconAction/IconAction";
import {
  currentToasts,
  dismissToast,
  serverToasts,
  subscribeToasts,
  type ToastItem,
} from "./toast";
import styles from "./Toaster.module.css";

const SWIPE_PX = 80;

/**
 * Where toasts from `toast()` appear: a polite live region at the bottom of
 * the screen, above page chrome but under overlays. It never takes focus.
 * Render it once, in the root layout.
 */
export function Toaster() {
  const live = useSyncExternalStore(subscribeToasts, currentToasts, serverToasts);
  const [shown, setShown] = useState<readonly ToastItem[]>(live);

  useEffect(() => {
    setShown((before) => {
      const gone = before.filter((item) => !live.some((l) => l.id === item.id));
      return [...live, ...gone].sort((a, b) => a.id - b.id);
    });
  }, [live]);

  return (
    <div role="status" aria-live="polite" className={styles.region}>
      {shown.map((item) => (
        <Toast
          key={item.id}
          item={item}
          present={live.some((l) => l.id === item.id)}
          onGone={() => setShown((all) => all.filter((t) => t.id !== item.id))}
        />
      ))}
    </div>
  );
}

/** One toast: rises in, sinks out, or slides off the way it was swiped. */
function Toast({
  item,
  present,
  onGone,
}: Readonly<{ item: ToastItem; present: boolean; onGone: () => void }>) {
  const ref = useRef<HTMLDivElement>(null);
  const from = useRef<number | null>(null);
  const motion = useMotionScope();
  const { mounted, leaving } = usePresence(present, () => {
    const el = ref.current;
    if (!el) return Promise.resolve();
    return motion.run(el, el.style.transform ? presets.slideOut : presets.sink);
  });

  useLayoutEffect(() => {
    if (ref.current) motion.play(ref.current, presets.rise);
  }, [motion]);

  useEffect(() => {
    if (!mounted) onGone();
  }, [mounted, onGone]);

  if (!mounted) return null;

  return (
    <div
      ref={ref}
      className={styles.toast}
      inert={leaving}
      aria-hidden={leaving || undefined}
      onPointerDown={(event) => {
        if ((event.target as Element).closest("button")) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        from.current = event.clientX;
      }}
      onPointerMove={(event) => {
        if (from.current === null) return;
        event.currentTarget.style.transform = `translateX(${event.clientX - from.current}px)`;
      }}
      onPointerUp={(event) => {
        if (from.current === null) return;
        const moved = event.clientX - from.current;
        const el = event.currentTarget;
        from.current = null;
        if (Math.abs(moved) >= SWIPE_PX) {
          el.style.setProperty("--slide-from", `translateX(${Math.sign(moved) * 120}%)`);
          dismissToast(item.id);
          return;
        }
        motion.play(el, presets.slideIn);
        el.style.transform = "";
      }}
    >
      <p className={styles.message}>{item.message}</p>
      {item.action ? (
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            item.action?.onAction();
            dismissToast(item.id);
          }}
        >
          {item.action.label}
        </button>
      ) : null}
      <IconAction icon="x" label="Dismiss" onClick={() => dismissToast(item.id)} />
    </div>
  );
}
