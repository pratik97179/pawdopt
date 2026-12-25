import styles from "./MatchCount.module.css";

/**
 * Tells screen readers how many pets fit, and where the count looks, each time
 * it changes. On screen the number stands on the button that opens those pets.
 * @param count total matching pets
 * @param scope where the count looks, such as "within 10 km"
 */
export function MatchCount({ count, scope }: Readonly<{ count: number; scope: string }>) {
  return (
    <p className={styles.count} role="status" aria-live="polite">
      {`${count} ${count === 1 ? "pet fits" : "pets fit"} your home ${scope}`}
    </p>
  );
}
