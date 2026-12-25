import { Tape } from "@/ui/system/primitives/Tape/Tape";
import styles from "./MatchCount.module.css";

/**
 * How many pets fit, in words.
 * @param count total matching pets
 */
export const fitText = (count: number) =>
  `${count} ${count === 1 ? "pet fits" : "pets fit"} your home`;

/**
 * Live count of pets that fit on a strip of tape. Where it looks is only told
 * to screen readers.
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
          {fitText(count)}
        </Tape>
      </strong>{" "}
      <span className={styles.scope}>{scope}</span>
    </p>
  );
}
