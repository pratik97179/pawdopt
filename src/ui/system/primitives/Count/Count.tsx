import styles from "./Count.module.css";

/**
 * A number that rolls into place each time it changes.
 * @param value the number shown
 */
export function Count({ value }: Readonly<{ value: number }>) {
  return (
    <span key={value} className={styles.count}>
      {value}
    </span>
  );
}
