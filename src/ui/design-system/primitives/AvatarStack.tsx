import { Avatar } from "./Avatar";
import styles from "./Avatar.module.css";

type Person = Readonly<{ name: string; src?: string }>;

type AvatarStackProps = Readonly<{
  people: readonly Person[];
  max?: number;
  size?: number;
}>;

/**
 * Overlapping avatars ringed in the page colour, with "+N" beyond max.
 * @param people Everyone in the stack.
 * @param max Avatars shown before the overflow count.
 */
export function AvatarStack({ people, max = 3, size = 36 }: AvatarStackProps) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <span
      className={styles.stack}
      role="group"
      aria-label={people.map((p) => p.name).join(", ")}
    >
      {shown.map((person) => (
        <span key={person.name} className={styles.ringed}>
          <Avatar {...person} size={size} />
        </span>
      ))}
      {extra > 0 && (
        <span
          className={`${styles.ringed} ${styles.avatar} ${styles.more}`}
          style={{ width: size, height: size, fontSize: size * 0.36 }}
        >
          +{extra}
        </span>
      )}
    </span>
  );
}
