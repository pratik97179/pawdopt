import styles from "./MatchDeck.module.css";

/** Says that the front card turns over. */
export function DeckHint() {
  return (
    <p className={styles.hint} aria-hidden="true">
      <span className={styles.mouse}>Click</span>
      <span className={styles.touch}>Tap</span> the card to see more about them
    </p>
  );
}
