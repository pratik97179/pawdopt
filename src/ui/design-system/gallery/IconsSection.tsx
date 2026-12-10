import { GoogleMark } from "@/ui/system/primitives/Icon/GoogleMark";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { iconNames } from "@/ui/system/primitives/Icon/names";
import styles from "./gallery.module.css";
import { Section } from "./Section";

/** Every icon with its name at 24px and 16px. */
export function IconsSection() {
  return (
    <Section title="Icons">
      <ul className={styles.icons}>
        {iconNames.map((name) => (
          <li key={name} className={styles.icon}>
            <span className={styles.iconSizes}>
              <Icon name={name} />
              <Icon name={name} size={16} />
            </span>
            <span className={styles.value}>{name}</span>
          </li>
        ))}
        <li className={styles.icon}>
          <span className={styles.iconSizes}>
            <Icon name="heart" filled />
            <Icon name="heart" filled size={16} />
          </span>
          <span className={styles.value}>heart (filled)</span>
        </li>
        <li className={styles.icon}>
          <span className={styles.iconSizes}>
            <GoogleMark size={24} />
            <GoogleMark size={16} />
          </span>
          <span className={styles.value}>google mark</span>
        </li>
      </ul>
    </Section>
  );
}
