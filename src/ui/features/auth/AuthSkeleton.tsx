import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./SignInForm.module.css";

/** A centred form still to come: its title, main button, field and second button. */
export function AuthSkeleton() {
  return (
    <div className={styles.card} role="status" aria-label="Loading">
      <Placeholder width="80%" height="2.75rem" />
      <Placeholder height="3rem" round="pill" />
      <Placeholder width="4rem" height="0.75rem" />
      <Placeholder height="3rem" />
      <Placeholder height="3rem" round="pill" />
    </div>
  );
}
