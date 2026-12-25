import styles from "./Greeting.module.css";
import { greetingFor } from "./greetingText";

/**
 * Discover page heading for screen readers: a time-of-day hello for signed-in users,
 * the pitch for guests. The sentence below it carries the visible headline.
 * @param name signed-in user's full name, or null for a guest
 */
export function Greeting({ name }: Readonly<{ name: string | null }>) {
  return (
    <h1 className={styles.greeting}>
      {greetingFor(name, new Date())}
    </h1>
  );
}
