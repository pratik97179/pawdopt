"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Lightbox } from "@/ui/system/compositions/Lightbox/Lightbox";
import styles from "./Gallery.module.css";

export type GalleryPhoto = Readonly<{ pathBase: string; alt: string }>;

/**
 * One large photo beside two small ones; a swipeable row on compact screens.
 * Any photo opens the full-screen viewer.
 * @param photos Photos in order, cover first.
 */
export function Gallery({
  photos,
}: Readonly<{ photos: readonly GalleryPhoto[] }>) {
  const [openAt, setOpenAt] = useState<number | null>(null);
  const [seen, setSeen] = useState(0);

  if (photos.length === 0) {
    return (
      <div className={styles.empty}>
        <Icon name="camera" />
        Photos are on the way.
      </div>
    );
  }

  return (
    <div className={styles.gallery}>
      <ul
        className={styles.grid}
        data-count={Math.min(photos.length, 3)}
        onScroll={({ currentTarget: row }) =>
          setSeen(Math.round(row.scrollLeft / row.clientWidth))
        }
      >
        {photos.map((photo, index) => (
          <li key={photo.pathBase}>
            <button
              type="button"
              aria-label={`View photo: ${photo.alt}`}
              onClick={() => setOpenAt(index)}
            >
              <Image
                src={`${photo.pathBase}-${index === 0 ? 1600 : 800}.webp`}
                alt={photo.alt}
                fill
                priority={index === 0}
                sizes={
                  index === 0
                    ? "(width < 47.5rem) 100vw, 66vw"
                    : "(width < 47.5rem) 100vw, 33vw"
                }
              />
            </button>
          </li>
        ))}
      </ul>
      {photos.length > 1 && (
        <>
          <span className={styles.counter} aria-hidden="true">
            {seen + 1} / {photos.length}
          </span>
          <span className={styles.all}>
            <Action emphasis="secondary" icon="grid" onClick={() => setOpenAt(0)}>
              Show all photos
            </Action>
          </span>
        </>
      )}
      <Lightbox
        photos={photos.map((p) => ({ src: `${p.pathBase}-1600.webp`, alt: p.alt }))}
        index={openAt}
        onIndexChange={setOpenAt}
      />
    </div>
  );
}
