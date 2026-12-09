import styles from "./MatchCount.module.css";

/**
 * Live count of pets that fit, with the area it covers.
 * @param count total matching pets
 * @param locality area name the radius is measured from
 * @param radiusKm search radius in kilometres
 * @param bump plays the count bump when the number changes
 */
export function MatchCount({
  count,
  locality,
  radiusKm,
  bump = false,
}: Readonly<{
  count: number;
  locality: string;
  radiusKm: number;
  bump?: boolean;
}>) {
  return (
    <div className={styles.result} role="status" aria-live="polite">
      <span
        key={count}
        className={`type-numeral ${styles.count}`}
        data-bump={bump || undefined}
      >
        {count}
      </span>
      <p className={styles.text}>
        <b>{count === 1 ? "pet fits" : "pets fit"} your home</b>
        <br />
        within {radiusKm} km of {locality}
      </p>
    </div>
  );
}
