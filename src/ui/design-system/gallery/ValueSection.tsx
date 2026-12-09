import styles from "./gallery.module.css";
import { Section } from "./Section";
import { compactOverrides, tokensIn } from "./tokenData";

/** Tokens that have no visual sample, listed by name and value. */
export function ValueSection({
  title,
  categories,
}: Readonly<{ title: string; categories: string[] }>) {
  return (
    <Section title={title}>
      <dl className={styles.values}>
        {categories.flatMap(tokensIn).map((t) => (
          <div key={t.name} className={styles.valueRow}>
            <dt className="type-footnote">
              <code>{t.name}</code>
            </dt>
            <dd className={styles.value}>
              {compactOverrides[t.name]
                ? `${t.value}, ${compactOverrides[t.name]} on compact screens`
                : t.value}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
