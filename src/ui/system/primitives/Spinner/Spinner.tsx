import styles from "./Spinner.module.css";

type SpinnerProps = Readonly<{
  label?: string;
  size?: "small" | "regular";
}>;

/**
 * Indeterminate progress ring drawn in the current text colour.
 * With a `label` it announces itself as a status; without one it is
 * decoration for a control that already reports `aria-busy`.
 * @param label accessible name, such as "Loading pets"
 * @param size small sits inside a control, regular stands alone
 */
export function Spinner({ label, size = "regular" }: SpinnerProps) {
  return label ? (
    <span
      role="status"
      aria-label={label}
      className={styles.spinner}
      data-size={size}
    />
  ) : (
    <span aria-hidden="true" className={styles.spinner} data-size={size} />
  );
}
