import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./PetMap.module.css";

/** Blank map with the location pill and stamps still to come. */
export function MapSkeleton() {
  return (
    <div
      className={styles.page}
      data-fill
      role="status"
      aria-label="Loading map"
    >
      <div className={styles.map} />
      <div className={styles.locate}>
        <Placeholder width="14rem" height="3rem" round="pill" />
      </div>
      <div className={styles.dock}>
        <div className={styles.stamps}>
          <Placeholder width="7.25rem" height="8.5rem" />
          <Placeholder width="7.25rem" height="8.5rem" />
          <Placeholder width="7.25rem" height="8.5rem" />
        </div>
      </div>
    </div>
  );
}
