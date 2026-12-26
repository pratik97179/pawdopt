"use client";

import { Action } from "@/ui/system/primitives/Action/Action";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./PetMap.module.css";
import { Stamps } from "./Stamps";

const ignore = () => {};

/** A sketched map with its stamps, whose counts and the viewer's place are still to come. */
export function MapSkeleton() {
  return (
    <div
      className={styles.page}
      data-one-screen
      role="status"
      aria-label="Loading map"
    >
      <div className={styles.map} data-loading />
      <div className={styles.locate} inert>
        <Action size="small" tint="sky" sticker="place">
          <Placeholder width="5rem" />
        </Action>
      </div>
      <div className={styles.dock} inert>
        <Stamps value="pets" counts={null} onValueChange={ignore} />
      </div>
    </div>
  );
}
