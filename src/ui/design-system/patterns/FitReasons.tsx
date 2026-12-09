import { Pill } from "../primitives/Pill";
import styles from "./FitReasons.module.css";
import { MAX_FIT_REASONS } from "./MatchDeck/deckCard.utils";

/**
 * Short reasons a pet fits, each with a check, for use over a photo.
 * @param reasons reason sentences, best first; only the first three show
 */
export function FitReasons({
  reasons,
}: Readonly<{ reasons: readonly string[] }>) {
  if (reasons.length === 0) return null;
  return (
    <ul aria-label="Why it fits" className={styles.list}>
      {reasons.slice(0, MAX_FIT_REASONS).map((reason) => (
        <li key={reason}>
          <Pill variant="glass" icon="check">
            {reason}
          </Pill>
        </li>
      ))}
    </ul>
  );
}
