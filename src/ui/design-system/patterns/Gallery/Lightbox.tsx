"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { IconAction } from "@/ui/system/primitives/IconAction/IconAction";
import { useModalDialog } from "../useModalDialog";
import type { GalleryPhoto } from "./Gallery";
import styles from "./Lightbox.module.css";

const SWIPE_PX = 50;

/**
 * Full-screen photo viewer with arrow keys, swipe and Esc.
 * @param photos Photos to page through.
 * @param start Index shown first.
 * @param onClose Called when the viewer should close.
 */
export function Lightbox({
  photos,
  start,
  onClose,
}: Readonly<{
  photos: readonly GalleryPhoto[];
  start: number;
  onClose: () => void;
}>) {
  const [index, setIndex] = useState(start);
  const dialog = useModalDialog(true, onClose, true);
  const pressedAt = useRef<number | null>(null);
  const step = (by: number) =>
    setIndex((i) => (i + by + photos.length) % photos.length);
  const photo = photos[index];

  return (
    <dialog
      ref={dialog}
      className={styles.lightbox}
      aria-label="Photos"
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
          key={photo.pathBase}
          src={`${photo.pathBase}-1600.webp`}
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
          onClick={onClose}
        />
      </span>
      {photos.length > 1 && (
        <div className={styles.controls}>
          <IconAction
            icon="chevron-left"
            label="Previous photo"
            emphasis="raised"
            onClick={() => step(-1)}
          />
          <span role="status">
            {index + 1} / {photos.length}
          </span>
          <IconAction
            icon="chevron-right"
            label="Next photo"
            emphasis="raised"
            onClick={() => step(1)}
          />
        </div>
      )}
    </dialog>
  );
}
