import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./DiscoverHero.module.css";

/** Location pill, sentence and count still to come. */
export function IntroSkeleton() {
  return (
    <div className={styles.intro}>
      <Placeholder width="11rem" height="2.75rem" round="pill" />
      <div className={styles.lines}>
        <Placeholder width="80%" height="1.75rem" />
        <Placeholder width="92%" height="1.75rem" />
        <Placeholder width="48%" height="1.75rem" />
      </div>
      <Placeholder width="14rem" height="1.25rem" />
    </div>
  );
}
