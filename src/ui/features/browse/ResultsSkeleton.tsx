import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./BrowseResults.module.css";

const TILES = 9;

/** The count line and tile grid while the first pets load. */
export function ResultsSkeleton() {
  return (
    <div className={styles.results}>
      <div className={styles.toolbar}>
        <Placeholder width="5rem" />
        <Placeholder width="9rem" height="2.25rem" round="pill" />
      </div>
      <ul className={styles.grid}>
        {Array.from({ length: TILES }, (_, i) => (
          <li key={i}>
            <Placeholder height="100%" round="card" />
          </li>
        ))}
      </ul>
    </div>
  );
}
