"use client";

import { useId, useRef, type PointerEvent, type ReactNode } from "react";
import { presets } from "@/ui/system/foundations/motion/presets";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";
import { IconAction } from "../../primitives/IconAction/IconAction";
import { Text } from "../../primitives/Text/Text";
import { ModalLayer } from "../modal/ModalLayer";
import { useModal } from "../modal/useModal";
import styles from "./Sheet.module.css";

/** Drag past this share of the panel's height, or flick faster, to close. */
const DISMISS_SHARE = 0.3;
const DISMISS_VELOCITY = 0.6;

/**
 * A modal panel on the side edge, or the bottom edge on compact screens.
 * Escape, the scrim, the close button and (on touch) dragging the grip down
 * close it; a short drag springs back.
 * @param open whether it is shown
 * @param onOpenChange receives false when the user dismisses it
 * @param title heading, and the sheet's accessible name
 * @param children the sheet's content, which scrolls on its own
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  children,
}: Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
}>) {
  const titleId = useId();
  const close = () => onOpenChange(false);
  const modal = useModal(open, {
    onClose: close,
    dismiss: ["escape", "outside"],
    enter: "slideIn",
    exit: "slideOut",
  });
  const motion = useMotionScope();
  const drag = useRef<{ y: number; t: number } | null>(null);

  const move = (event: PointerEvent) => {
    const panel = modal.panel.current;
    if (!drag.current || !panel) return;
    const dy = Math.max(0, event.clientY - drag.current.y);
    panel.style.transform = `translateY(${dy}px)`;
  };

  const release = (event: PointerEvent) => {
    const panel = modal.panel.current;
    if (!drag.current || !panel) return;
    const dy = event.clientY - drag.current.y;
    const velocity = dy / Math.max(1, event.timeStamp - drag.current.t);
    drag.current = null;
    if (dy > panel.offsetHeight * DISMISS_SHARE || velocity > DISMISS_VELOCITY) {
      close();
      return;
    }
    motion.play(panel, presets.slideIn);
    panel.style.transform = "";
  };

  if (!modal.mounted) return null;

  return (
    <ModalLayer modal={modal} aria-labelledby={titleId}>
      <div ref={modal.panel} className={styles.panel}>
        <div
          className={styles.grip}
          aria-hidden="true"
          onPointerDown={(event) => {
            if (event.pointerType !== "touch") return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { y: event.clientY, t: event.timeStamp };
          }}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
        >
          <span className={styles.handle} />
        </div>
        <header className={styles.header}>
          <Text role="heading" as="h2" id={titleId}>
            {title}
          </Text>
          <IconAction icon="x" label="Close" onClick={close} />
        </header>
        <div className={styles.body}>{children}</div>
      </div>
    </ModalLayer>
  );
}
