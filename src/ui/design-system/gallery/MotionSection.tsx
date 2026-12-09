import styles from "./gallery.module.css";
import { Section } from "./Section";
import { TokenLabel } from "./TokenLabel";
import { tokensIn } from "./tokenData";

const durations = ["motion-fast", "motion-base", "motion-slow"];

/** Transition used to preview a duration or an easing. */
function preview(name: string): React.CSSProperties {
  const duration = durations.includes(name) ? name : "motion-slow";
  const easing = name.startsWith("ease-") ? name : "ease-out";
  return {
    transition: `transform var(--${duration}) var(--${easing})`,
  };
}

/** Durations and easings that play on hover or focus, plus gesture values. */
export function MotionSection() {
  const motion = tokensIn("motion");
  const playable = [
    ...motion.filter((t) => durations.includes(t.name)),
    ...tokensIn("ease"),
  ];
  return (
    <Section title="Motion">
      <p className={styles.hint}>Hover or focus a track to play it.</p>
      <ul className={styles.rows}>
        {playable.map((t) => (
          <li key={t.name} className={styles.motionRow}>
            <TokenLabel name={t.name} value={t.value} />
            <button
              type="button"
              className={styles.track}
              aria-label={`Play ${t.name}`}
            >
              <span className={styles.runner} style={preview(t.name)} />
            </button>
          </li>
        ))}
      </ul>
      <ul className={styles.samples}>
        {motion
          .filter((t) => !durations.includes(t.name))
          .map((t) => (
            <li key={t.name}>
              <TokenLabel name={t.name} value={t.value} />
            </li>
          ))}
      </ul>
    </Section>
  );
}
