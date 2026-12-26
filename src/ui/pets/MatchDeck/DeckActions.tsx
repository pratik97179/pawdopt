import { Action } from "@/ui/system/primitives/Action/Action";
import { IconAction } from "@/ui/system/primitives/IconAction/IconAction";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./DeckActions.module.css";

/**
 * Sticker buttons under the deck: pass, the save placeholder and the link to the front pet.
 * The round ones have no words and name themselves in a tooltip on hover or focus.
 * @param onPass called when "Not for me" is pressed
 * @param meet name and profile link of the front pet, or null while it loads
 * @param onMeet called as that link is followed
 */
export function DeckActions({
  onPass,
  meet,
  onMeet,
}: Readonly<{
  onPass: () => void;
  meet: Readonly<{ name: string; href: string }> | null;
  onMeet: () => void;
}>) {
  return (
    <div className={styles.actions}>
      <span className={styles.tip} data-tip="Not for me">
        <IconAction sticker="no" label="Not for me" tint="sky" size="large" onClick={onPass} />
      </span>
      <span className={styles.tip} data-tip="Shortlist is coming soon">
        <IconAction sticker="heart" label="Save to shortlist" tint="peach" size="large" disabled />
      </span>
      {meet ? (
        <Action href={meet.href} emphasis="hero" size="large" onClick={onMeet}>
          Meet {meet.name}
        </Action>
      ) : (
        <Action emphasis="hero" size="large">
          Meet <Placeholder width="4rem" />
        </Action>
      )}
    </div>
  );
}
