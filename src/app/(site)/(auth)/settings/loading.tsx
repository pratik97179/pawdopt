import { PageGrid } from "@/ui/features/layout/PageGrid";
import { SettingsSkeleton } from "@/ui/features/settings/SettingsSkeleton";
import styles from "@/ui/features/settings/SettingsCard.module.css";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";

/** Settings placeholder while the user's details load. */
export default function Loading() {
  return (
    <PageTransition>
      <PageGrid>
        <div className={styles.page}>
          <h1 className="type-title-1">Settings</h1>
          <SettingsSkeleton />
        </div>
      </PageGrid>
    </PageTransition>
  );
}
