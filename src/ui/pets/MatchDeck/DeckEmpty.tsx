import { Photo } from "@/ui/system/primitives/Photo/Photo";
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
 * left: a photo, a title, one line and one action on the front print.
 * @param photo file shown on the print, decorative
 * @param title what happened, in a few words
 * @param message the next step in one sentence
 * @param action the single way forward
 */
export function DeckEmpty({
  photo,
  title,
  message,
  action,
}: Readonly<{
  photo: string;
  title: string;
  message: string;
  action: Action;
}>) {
  return (
    <div className={`${styles.column} ${own.column}`}>
      <div className={`${styles.deck} ${own.deck}`} data-deck>
        <div className={styles.card} data-pos="2" aria-hidden="true" />
        <div className={styles.card} data-pos="1" aria-hidden="true" />
        <div className={`${styles.card} ${own.front}`} data-pos="0">
          <div className={own.photo}>
            <Photo src={photo} alt="" sizes="26rem" />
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
