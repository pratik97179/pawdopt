import { Icon } from "../../icons/Icon";
import { RoundAction } from "../../primitives/RoundAction";
import styles from "./MatchDeck.module.css";

/**
 * Round actions under the deck: pass on the top pet, and the save placeholder.
 * @param onPass called when "Not for me" is pressed
 * @param disabled true while the top card is leaving
 */
export function DeckActions({
  onPass,
  disabled,
}: Readonly<{ onPass: () => void; disabled: boolean }>) {
  return (
    <div className={styles.actions}>
      <RoundAction aria-label="Not for me" onClick={onPass} disabled={disabled}>
        <Icon name="x" />
      </RoundAction>
      <RoundAction aria-label="Save to shortlist" tone="accent" disabled>
        <Icon name="heart" />
      </RoundAction>
    </div>
  );
}
