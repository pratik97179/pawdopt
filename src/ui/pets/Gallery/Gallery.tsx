"use client";

import Image from "next/image";
import { useState } from "react";
import { leadName } from "@/ui/pets/LeadPhoto/LeadPhoto";
import { useLead } from "@/ui/pets/LeadPhoto/lead";
import { SharedTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Lightbox } from "@/ui/system/compositions/Lightbox/Lightbox";
import styles from "./Gallery.module.css";

export type GalleryPhoto = Readonly<{ pathBase: string; alt: string }>;

/**
 * One large photo beside two small ones; a swipeable row on compact screens.
 * Any photo opens the full-screen viewer.
 * The cover grows out of the photo the viewer opened, which stands behind it
 * until the large file is in.
 * @param petId The pet, for the cover's shared name.
 * @param photos Photos in order, cover first.
 */
export function Gallery({
  petId,
  photos,
}: Readonly<{ petId: string; photos: readonly GalleryPhoto[] }>) {
  const lead = useLead();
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
              <SharedTransition
                name={index === 0 ? leadName(petId) : undefined}
              >
                <Image
                  style={
                    index === 0 && lead?.petId === petId
                      ? { background: `url("${lead.src}") center / cover` }
                      : undefined
                  }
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
              </SharedTransition>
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
            <Action
              emphasis="secondary"
              icon="grid"
              onClick={() => setOpenAt(0)}
            >
              Show all photos
            </Action>
          </span>
        </>
      )}
      <Lightbox
        photos={photos.map((p) => ({
          src: `${p.pathBase}-1600.webp`,
          alt: p.alt,
        }))}
        index={openAt}
        onIndexChange={setOpenAt}
      />
    </div>
  );
}
