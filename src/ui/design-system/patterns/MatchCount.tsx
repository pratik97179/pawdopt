import styles from "./MatchCount.module.css";

/**
 * Live count of pets that fit, with the area it covers.
 * @param count total matching pets
 * @param locality area name the radius is measured from
 * @param radiusKm search radius in kilometres
 */
export function MatchCount({
  count,
  locality,
  radiusKm,
}: Readonly<{ count: number; locality: string; radiusKm: number }>) {
  return (
    <div className={styles.result} role="status">
      <span className={`type-numeral ${styles.count}`}>{count}</span>
      <p className={styles.text}>
        <b>{count === 1 ? "pet fits" : "pets fit"} your home</b>
        <br />
        within {radiusKm} km of {locality}
      </p>
    </div>
  );
}
