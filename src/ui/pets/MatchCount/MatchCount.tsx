import { Tape } from "@/ui/system/primitives/Tape/Tape";
import styles from "./MatchCount.module.css";

/**
 * Live count of pets that fit on a strip of tape, with where it looks. A phone
 * shows only the tape; the rest stays for screen readers.
 * @param count total matching pets
 * @param scope where the count looks, such as "within 10 km"
 * @param bump plays the count bump when the number changes
 */
export function MatchCount({
  count,
  scope,
  bump = false,
}: Readonly<{
  count: number;
  scope: string;
  bump?: boolean;
}>) {
  return (
    <p className={styles.result} role="status" aria-live="polite">
      <strong
        key={count}
        className={styles.count}
        data-bump={bump || undefined}
      >
        <Tape turn={-0.8}>
          {count} {count === 1 ? "pet fits" : "pets fit"} your home
        </Tape>
      </strong>{" "}
      <span className={styles.scope}>{scope}</span>
    </p>
  );
}
