"use client";

import { useId, useRef, type PointerEvent, type ReactNode } from "react";
import { Icon } from "../icons/Icon";
import { IconButton } from "../primitives/IconButton";
import styles from "./Sheet.module.css";
import { useModalDialog } from "./useModalDialog";

const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 0.6;

type Props = Readonly<{
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}>;

/**
 * Bottom sheet under bp-compact and side sheet above, on a native dialog.
 * Esc, the scrim and a downward drag on touch close it; body scroll is locked.
 */
export function Sheet({ open, title, onClose, children }: Props) {
  const ref = useModalDialog(open, onClose, true);
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; t: number } | null>(null);
  const titleId = useId();

  const move = (e: PointerEvent) => {
    if (!drag.current || !panel.current) return;
    const dy = Math.max(0, e.clientY - drag.current.y);
    panel.current.style.transform = `translateY(${dy}px)`;
  };

  const end = (e: PointerEvent) => {
    if (!drag.current || !panel.current) return;
    const dy = e.clientY - drag.current.y;
    const velocity = dy / Math.max(1, e.timeStamp - drag.current.t);
    drag.current = null;
    panel.current.style.transform = "";
    if (dy > DISMISS_DISTANCE || velocity > DISMISS_VELOCITY) onClose();
  };

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={panel} className={styles.panel}>
        <div
          className={styles.grip}
          aria-hidden="true"
          onPointerDown={(e) => {
            if (e.pointerType !== "touch") return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { y: e.clientY, t: e.timeStamp };
          }}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        >
          <span className={styles.handle} />
        </div>
        <header className={styles.header}>
          <h2 id={titleId} className="type-title-3">
            {title}
          </h2>
          <IconButton aria-label="Close" onClick={onClose}>
            <Icon name="x" size={20} />
          </IconButton>
        </header>
        <div className={styles.body}>{children}</div>
      </div>
    </dialog>
  );
}
