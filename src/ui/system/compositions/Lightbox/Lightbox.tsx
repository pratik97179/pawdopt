"use client";

import Image from "next/image";
import { useRef } from "react";
import { IconAction } from "../../primitives/IconAction/IconAction";
import { ModalLayer } from "../modal/ModalLayer";
import { useModal } from "../modal/useModal";
import styles from "./Lightbox.module.css";

export type LightboxPhoto = Readonly<{ src: string; alt: string }>;

const SWIPE_PX = 50;

/**
 * Full-screen photo viewer. Arrow keys, swipes and the buttons page through
 * the photos; Escape, a press outside the photo or the close button close it.
 * @param photos photos to page through
 * @param index the photo shown, or null when closed
 * @param onIndexChange receives the next index, or null to close
 */
export function Lightbox({
  photos,
  index,
  onIndexChange,
}: Readonly<{
  photos: readonly LightboxPhoto[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
}>) {
  const open = index !== null;
  const last = useRef(0);
  if (index !== null) last.current = index;
  const shown = index ?? last.current;
  const pressedAt = useRef<number | null>(null);
  const modal = useModal(open, {
    onClose: () => onIndexChange(null),
    dismiss: ["escape", "outside"],
    enter: "zoomIn",
    exit: "zoomOut",
  });
  const step = (by: number) =>
    onIndexChange((shown + by + photos.length) % photos.length);
  const photo = photos[shown];
  if (!modal.mounted || !photo) return null;

  return (
    <ModalLayer modal={modal} tone="solid" aria-label="Photos">
      <div
        ref={modal.panel}
        className={styles.panel}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
      >
        <div
          className={styles.stage}
          onPointerDown={(event) => {
            pressedAt.current = event.clientX;
          }}
          onPointerUp={(event) => {
            if (pressedAt.current === null) return;
            const moved = event.clientX - pressedAt.current;
            pressedAt.current = null;
            if (Math.abs(moved) >= SWIPE_PX) step(moved < 0 ? 1 : -1);
          }}
        >
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="100vw"
            draggable={false}
          />
        </div>
        <span className={styles.close}>
          <IconAction
            icon="x"
            label="Close photos"
            emphasis="raised"
            onClick={() => onIndexChange(null)}
          />
        </span>
        {photos.length > 1 ? (
          <div className={styles.controls}>
            <IconAction
              icon="chevron-left"
              label="Previous photo"
              emphasis="raised"
              onClick={() => step(-1)}
            />
            <span role="status">
              {shown + 1} / {photos.length}
            </span>
            <IconAction
              icon="chevron-right"
              label="Next photo"
              emphasis="raised"
              onClick={() => step(1)}
            />
          </div>
        ) : null}
      </div>
    </ModalLayer>
  );
}
