import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./SettingsCard.module.css";

/** The settings card while the user's details load. */
export function SettingsSkeleton() {
  return (
    <div className={styles.card} role="status" aria-label="Loading settings">
      <div className={styles.head}>
        <Placeholder width="4rem" height="4rem" round="circle" />
        <div className={styles.who}>
          <Placeholder width="9rem" height="1.75rem" />
        </div>
      </div>
      <div className={styles.panel}>
        <Placeholder height="4.25rem" />
        <Placeholder height="7rem" />
        <Placeholder height="5.5rem" />
        <Placeholder width="70%" height="2.75rem" />
        <Placeholder height="3rem" round="pill" />
      </div>
      <div className={styles.rows}>
        <Placeholder height="3rem" />
      </div>
    </div>
  );
}
