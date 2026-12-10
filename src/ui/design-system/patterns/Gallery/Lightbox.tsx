"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Icon } from "../../icons/Icon";
import { IconButton } from "../../primitives/IconButton";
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
        <IconButton aria-label="Close photos" onClick={onClose}>
          <Icon name="x" />
        </IconButton>
      </span>
      {photos.length > 1 && (
        <div className={styles.controls}>
          <IconButton aria-label="Previous photo" onClick={() => step(-1)}>
            <Icon name="chevron-left" />
          </IconButton>
          <span role="status">
            {index + 1} / {photos.length}
          </span>
          <IconButton aria-label="Next photo" onClick={() => step(1)}>
            <Icon name="chevron-right" />
          </IconButton>
        </div>
      )}
    </dialog>
  );
}
