import { Icon } from "@/ui/system/primitives/Icon/Icon";
import type { IconName } from "@/ui/system/primitives/Icon/names";
import { Action } from "@/ui/system/primitives/Action/Action";
import own from "./DeckEmpty.module.css";
import styles from "./MatchDeck.module.css";

type Action = Readonly<
  { label: string } & (
    | { href: string; onClick?: undefined }
    | { href?: undefined; onClick: () => void }
  )
>;

/**
 * Empty deck drawn as a print on the stack, so the page keeps its shape when no card is
 * left: an icon, a title, one line and one action, centred on the front print.
 * @param icon shown in the blank photo
 * @param title what happened, in a few words
 * @param message the next step in one sentence
 * @param action the single way forward
 */
export function DeckEmpty({
  icon,
  title,
  message,
  action,
}: Readonly<{
  icon: IconName;
  title: string;
  message: string;
  action: Action;
}>) {
  return (
    <div className={`${styles.column} ${own.column}`}>
      <div className={styles.deck} data-deck>
        <div className={styles.card} data-pos="2" aria-hidden="true" />
        <div className={styles.card} data-pos="1" aria-hidden="true" />
        <div className={`${styles.card} ${own.front}`} data-pos="0">
          <div className={own.blank} aria-hidden="true">
            <Icon name={icon} size={32} />
          </div>
          <div className={own.caption}>
            <h2>{title}</h2>
            <p>{message}</p>
            {action.href !== undefined ? (
              <Action href={action.href}>{action.label}</Action>
            ) : (
              <Action onClick={action.onClick}>{action.label}</Action>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
