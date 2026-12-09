import styles from "./Spinner.module.css";

/**
 * Indeterminate progress ring.
 * @param label Accessible name announced to assistive tech.
 */
export function Spinner({ label = "Loading" }: Readonly<{ label?: string }>) {
  return <span role="status" aria-label={label} className={styles.spinner} />;
}
