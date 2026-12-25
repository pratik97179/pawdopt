import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./PetMap.module.css";

const STAMPS = ["pets", "vets", "stores"] as const;

/** A sketched map with the location pill and blank stamps, until the real one is drawn. */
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
      <div className={styles.dock}>
        <div className={styles.stamps}>
          {STAMPS.map((stamp) => (
            <div key={stamp} className={styles.stamp}>
              <span className={styles.paper} />
              <div className={styles.blankStamp}>
                <Placeholder height="100%" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
