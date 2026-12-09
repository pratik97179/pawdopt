import styles from "./gallery.module.css";

/** Titled block of the gallery. */
export function Section({
  title,
  children,
}: Readonly<{ title: string; children: React.ReactNode }>) {
  const id = title.toLowerCase().replaceAll(" ", "-");
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id} className="type-title-2">
        {title}
      </h2>
      {children}
    </section>
  );
}
