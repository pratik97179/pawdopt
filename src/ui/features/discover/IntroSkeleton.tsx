import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./DiscoverHero.module.css";

/** The note, with its sentence and location, and the count still to come. */
export function IntroSkeleton() {
  return (
    <div className={styles.intro}>
      <div className={styles.note}>
        <div className={styles.place}>
          <Placeholder width="11rem" height="2.25rem" round="card" />
        </div>
        <div className={styles.lines}>
          <Placeholder width="80%" height="1.75rem" />
          <Placeholder width="92%" height="1.75rem" />
          <Placeholder width="48%" height="1.75rem" />
        </div>
      </div>
      <Placeholder width="14rem" height="1.25rem" />
    </div>
  );
}
