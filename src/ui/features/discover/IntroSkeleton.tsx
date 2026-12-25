import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./DiscoverHero.module.css";
import note from "./HomeNote.module.css";

/** The note, with its sentence, count and location still to come. */
export function IntroSkeleton() {
  return (
    <div className={styles.intro}>
      <div className={styles.place}>
        <Placeholder width="9rem" height="2.25rem" round="card" />
      </div>
      <div className={note.slot}>
        <div className={note.note}>
          <div className={styles.lines}>
            <Placeholder width="80%" height="1.75rem" />
            <Placeholder width="92%" height="1.75rem" />
            <Placeholder width="48%" height="1.75rem" />
          </div>
        </div>
      </div>
    </div>
  );
}
