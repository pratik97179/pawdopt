import { contrastRatio } from "../tokens/contrast";
import styles from "./gallery.module.css";
import { Section } from "./Section";
import { TokenLabel } from "./TokenLabel";
import { pageColor, tokensIn } from "./tokenData";

/** Swatch per colour token with its contrast against the page. */
export function ColorSection() {
  return (
    <Section title="Colour">
      <ul className={styles.swatches}>
        {tokensIn("color").map((t) => (
          <li key={t.name} className={styles.swatch}>
            <span
              className={styles.chip}
              style={{ background: `var(--${t.name})` }}
            />
            <TokenLabel
              name={t.name}
              value={t.value}
              note={`${contrastRatio(t.value, pageColor).toFixed(2)}:1 on page`}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
