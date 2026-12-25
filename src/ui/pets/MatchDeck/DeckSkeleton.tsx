import { Pin } from "@/ui/system/primitives/Pin/Pin";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { Print } from "@/ui/system/primitives/Print/Print";
import actions from "./DeckActions.module.css";
import styles from "./MatchDeck.module.css";

/** The pinned cards, blank, and the buttons under them while the first matches load. */
export function DeckSkeleton() {
  return (
    <div className={styles.column} role="status" aria-label="Loading pets">
      <div className={styles.deck} data-deck>
        <div className={styles.card} data-pos="2">
          <Print turn={-4} mat="plain" media={null} />
        </div>
        <div className={styles.card} data-pos="1">
          <Print turn={3.5} mat="plain" media={null} />
        </div>
        <div className={styles.card} data-pos="0">
          <Print turn={-1} media={<Placeholder height="100%" />}>
            <div className={styles.blank}>
              <Placeholder width="45%" height="1.5rem" />
            </div>
          </Print>
        </div>
        <Pin size="large" />
      </div>
      <p className={styles.hint} aria-hidden="true">
        &nbsp;
      </p>
      <div className={actions.actions}>
        <Placeholder width="3.5rem" height="3.5rem" round="circle" />
        <Placeholder width="3.5rem" height="3.5rem" round="circle" />
        <Placeholder width="9rem" height="3.5rem" round="card" />
      </div>
    </div>
  );
}
