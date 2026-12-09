import styles from "./gallery.module.css";
import { Section } from "./Section";
import { TokenLabel } from "./TokenLabel";
import { tokensIn } from "./tokenData";

/** Bars showing every spacing step. */
export function SpaceSection() {
  return (
    <Section title="Space">
      <ul className={styles.rows}>
        {tokensIn("space").map((t) => (
          <li key={t.name} className={styles.spaceRow}>
            <TokenLabel name={t.name} value={t.value} />
            <span
              className={styles.bar}
              style={{ width: `var(--${t.name})` }}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** One shape per corner radius. */
export function RadiusSection() {
  return (
    <Section title="Radius">
      <ul className={styles.samples}>
        {tokensIn("radius").map((t) => (
          <li key={t.name} className={styles.sample}>
            <span
              className={styles.shape}
              style={{ borderRadius: `var(--${t.name})` }}
            />
            <TokenLabel name={t.name} value={t.value} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** One surface per elevation. */
export function ShadowSection() {
  return (
    <Section title="Shadow">
      <ul className={styles.samples}>
        {tokensIn("shadow").map((t) => (
          <li key={t.name} className={styles.sample}>
            <span
              className={styles.surface}
              style={{ boxShadow: `var(--${t.name})` }}
            />
            <TokenLabel name={t.name} value={t.value} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
