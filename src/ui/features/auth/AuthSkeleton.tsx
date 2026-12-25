import { Action } from "@/ui/system/primitives/Action/Action";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { BlankControl } from "@/ui/system/primitives/TextInput/BlankControl";
import styles from "./SignInForm.module.css";

/** A centred form with its buttons and field in place, and their words still to come. */
export function AuthSkeleton() {
  return (
    <div className={styles.card} role="status" aria-label="Loading">
      <Placeholder width="80%" height="2.25rem" />
      <div inert>
        <Action size="large" fit="fill">
          <Placeholder width="10rem" />
        </Action>
      </div>
      <div className={styles.blankDivider}>
        <Placeholder width="1.25rem" height="0.75rem" />
      </div>
      <div className={styles.form} inert>
        <Placeholder width="4rem" height="0.875rem" />
        <BlankControl />
        <Action emphasis="secondary" fit="fill">
          <Placeholder width="9rem" />
        </Action>
      </div>
    </div>
  );
}
