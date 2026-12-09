import styles from "./gallery.module.css";
import { Section } from "./Section";
import { TokenLabel } from "./TokenLabel";
import { compactOverrides, tokensIn, typeStyles } from "./tokenData";

const type = new Map(tokensIn("type").map((t) => [t.name, t.value]));

/** Size, line height, weight and tracking of one text style. */
function describe(style: string): string {
  const [size, line, weight, tracking] = [
    "size",
    "line",
    "weight",
    "tracking",
  ].map((part) => type.get(`type-${style}-${part}`));
  const compact = compactOverrides[`type-${style}-size`];
  const spec = `${size} / ${line} / ${weight} / ${tracking}`;
  return compact ? `${spec}, ${compact} on compact screens` : spec;
}

/** A sample line in every text style. */
export function TypeSection() {
  return (
    <Section title="Type">
      <ul className={styles.rows}>
        {typeStyles.map((style) => (
          <li key={style} className={styles.typeRow}>
            <p className={`type-${style}`}>
              {style === "numeral" ? "128" : "Meet Juniper"}
            </p>
            <TokenLabel name={`type-${style}`} value={describe(style)} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
