import styles from "./gallery.module.css";

/** Token name with its literal value and an optional note. */
export function TokenLabel({
  name,
  value,
  note,
}: Readonly<{ name: string; value?: string; note?: string }>) {
  return (
    <span className={styles.label}>
      <code className="type-footnote">{name}</code>
      {value && <span className={styles.value}>{value}</span>}
      {note && <span className={styles.value}>{note}</span>}
    </span>
  );
}
