import { Action } from "@/ui/system/primitives/Action/Action";
import { IconAction } from "@/ui/system/primitives/IconAction/IconAction";
import styles from "./DeckActions.module.css";

/**
 * Actions under the deck: pass, the save placeholder and the link to the top pet.
 * The round actions are icon only and name themselves in a tooltip on hover or focus.
 * @param onPass called when "Not for me" is pressed
 * @param meet name and profile link of the top pet
 * @param onMeet called as that link is followed
 */
export function DeckActions({
  onPass,
  meet,
  onMeet,
}: Readonly<{
  onPass: () => void;
  meet: Readonly<{ name: string; href: string }>;
  onMeet: () => void;
}>) {
  return (
    <div className={styles.actions}>
      <span className={`${styles.tip} ${styles.pass}`} data-tip="Not for me">
        <IconAction
          icon="x"
          label="Not for me"
          emphasis="raised"
          size="large"
          onClick={onPass}
        />
      </span>
      <span
        className={`${styles.tip} ${styles.like}`}
        data-tip="Shortlist is coming soon"
      >
        <IconAction
          icon="heart"
          label="Save to shortlist"
          emphasis="raised"
          size="large"
          disabled
        />
      </span>
      <Action href={meet.href} onClick={onMeet}>
        Meet {meet.name}
      </Action>
    </div>
  );
}
