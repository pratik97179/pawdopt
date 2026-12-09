import styles from "./Greeting.module.css";
import { greetingFor } from "./greetingText";

/**
 * Discover headline: a time-of-day hello for signed-in users, the pitch for guests.
 * @param name signed-in user's full name, or null for a guest
 */
export function Greeting({ name }: Readonly<{ name: string | null }>) {
  return (
    <h1 className={`type-title-1 ${styles.greeting}`}>
      {greetingFor(name, new Date())}
    </h1>
  );
}
