import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import actions from "./DeckActions.module.css";
import styles from "./MatchDeck.module.css";

/** The stack with a blank print on top, and its actions, while the first matches load. */
export function DeckSkeleton() {
  return (
    <div className={styles.column} role="status" aria-label="Loading pets">
      <div className={styles.deck} data-deck>
        <div className={styles.card} data-pos="2" />
        <div className={styles.card} data-pos="1" />
        <div className={styles.card} data-pos="0">
          <div className={styles.photo}>
            <Placeholder height="100%" />
          </div>
          <div className={`${styles.caption} ${styles.blankTitle}`}>
            <Placeholder width="45%" height="1.5rem" />
          </div>
        </div>
      </div>
      <p className={styles.hint} aria-hidden="true">
        &nbsp;
      </p>
      <div className={actions.actions}>
        <Placeholder width="3rem" height="3rem" round="circle" />
        <Placeholder width="3rem" height="3rem" round="circle" />
        <Placeholder width="8.5rem" height="3rem" round="pill" />
      </div>
    </div>
  );
}
