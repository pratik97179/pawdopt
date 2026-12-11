import styles from "./Meter.module.css";

const SEGMENTS = [1, 2, 3, 4, 5];

/**
 * Labelled 1 to 5 track.
 * @param label Visible and accessible name.
 * @param value Current level from 1 to 5.
 */
export function Meter({
  label,
  value,
}: Readonly<{ label: string; value: number }>) {
  return (
    <div className={styles.meter}>
      <span className={styles.label}>{label}</span>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={5}
        aria-valuenow={value}
        className={styles.track}
      >
        {SEGMENTS.map((n) => (
          <span key={n} className={styles.segment} data-on={n <= value} />
        ))}
      </div>
    </div>
  );
}
