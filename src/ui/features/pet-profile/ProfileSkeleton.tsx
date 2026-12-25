import { StickyPanel } from "@/ui/features/layout/StickyPanel";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import apply from "./ApplyPanel.module.css";
import styles from "./ProfileSections.module.css";

const TRAITS = 4;
const STEPS = 4;

/** What a pet is like and its story, while they load. */
export function ProfileSkeleton() {
  return (
    <div>
      <div className={styles.block}>
        <div className={styles.blankTitle}>
          <Placeholder width="12rem" height="1.5rem" />
        </div>
        <ul className={styles.traits}>
          {Array.from({ length: TRAITS }, (_, i) => (
            <li key={i}>
              <Placeholder width="1.5rem" height="1.5rem" round="circle" />
              <div className={styles.blankLines}>
                <Placeholder width="60%" />
                <Placeholder width="80%" height="0.875rem" />
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.block}>
        <div className={styles.blankTitle}>
          <Placeholder width="8rem" height="1.5rem" />
        </div>
        <div className={styles.prose}>
          <Placeholder />
          <Placeholder width="94%" />
          <Placeholder width="70%" />
        </div>
      </div>
    </div>
  );
}

/** The panel beside the pet, with its title, button and steps still to come. */
export function ApplySkeleton() {
  return (
    <StickyPanel label="Loading">
      <div className={styles.blankTitle}>
        <Placeholder width="60%" height="2.8rem" />
      </div>
      <div inert>
        <Action size="large" fit="fill">
          <Placeholder width="7rem" />
        </Action>
      </div>
      <ol className={apply.steps}>
        {Array.from({ length: STEPS }, (_, i) => (
          <li key={i}>
            <span className={apply.dot} />
            <div className={styles.blankLines}>
              <Placeholder width="50%" />
              <Placeholder width="70%" height="0.875rem" />
            </div>
          </li>
        ))}
      </ol>
    </StickyPanel>
  );
}
