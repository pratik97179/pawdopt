import { Meter } from "@/ui/pets/Meter/Meter";
import styles from "./gallery.module.css";
import { Section } from "./Section";

/** Meter at three levels. */
export function MeterSection() {
  return (
    <Section title="Meter">
      <div className={styles.formGrid}>
        <Meter label="Energy, 1 of 5" value={1} />
        <Meter label="Energy, 3 of 5" value={3} />
        <Meter label="Energy, 5 of 5" value={5} />
      </div>
    </Section>
  );
}
