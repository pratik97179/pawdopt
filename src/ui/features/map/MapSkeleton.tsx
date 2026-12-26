"use client";

import { Action } from "@/ui/system/primitives/Action/Action";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./PetMap.module.css";
import { CategoryPicker } from "./CategoryPicker";

const ignore = () => {};

/** A sketched map with its category stickers, whose counts and the viewer's place are still to come. */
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
        <CategoryPicker value="pets" counts={null} onValueChange={ignore} />
      </div>
    </div>
  );
}
