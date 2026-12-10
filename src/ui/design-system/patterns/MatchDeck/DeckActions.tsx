import { Icon } from "../../icons/Icon";
import { Button } from "../../primitives/Button";
import { RoundAction } from "../../primitives/RoundAction";
import styles from "./MatchDeck.module.css";

/**
 * Actions under the deck: pass, the save placeholder and the link to the top pet.
 * The round actions are icon only and name themselves in a tooltip on hover or focus.
 * @param onPass called when "Not for me" is pressed
 * @param disabled true while the top card is leaving
 * @param meet name and profile link of the top pet
 */
export function DeckActions({
  onPass,
  disabled,
  meet,
}: Readonly<{
  onPass: () => void;
  disabled: boolean;
  meet: Readonly<{ name: string; href: string }>;
}>) {
  return (
    <div className={styles.actions}>
      <span className={`${styles.tip} ${styles.pass}`} data-tip="Not for me">
        <RoundAction
          aria-label="Not for me"
          onClick={onPass}
          disabled={disabled}
        >
          <Icon name="x" />
        </RoundAction>
      </span>
      <span
        className={`${styles.tip} ${styles.like}`}
        data-tip="Shortlist is coming soon"
      >
        <RoundAction aria-label="Save to shortlist" disabled>
          <Icon name="heart" />
        </RoundAction>
      </span>
      <Button href={meet.href}>Meet {meet.name}</Button>
    </div>
  );
}
