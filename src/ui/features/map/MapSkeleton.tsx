"use client";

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
      <div className={styles.locate}>
        <Placeholder width="11rem" height="2.75rem" round="pill" />
      </div>
      <div className={styles.dock} inert>
        <Stamps value="pets" counts={null} onValueChange={ignore} />
      </div>
    </div>
  );
}
