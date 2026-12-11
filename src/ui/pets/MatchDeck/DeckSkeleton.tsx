import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./MatchDeck.module.css";

/** Placeholder card shown while the first matches load. */
export function DeckSkeleton() {
  return (
    <div className={styles.column} aria-busy="true">
      <div className={styles.deck} data-deck>
        <div className={styles.card} data-pos="0">
          <Placeholder height="100%" />
        </div>
      </div>
    </div>
  );
}
