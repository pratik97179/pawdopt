import type { Fact, PetPage, Topic } from "./profileCopy";
import styles from "./PetNote.module.css";

function Facts({ facts, paired }: Readonly<{ facts: readonly Fact[]; paired?: boolean }>) {
  return (
    <dl className={styles.facts} data-paired={paired}>
      {facts.map(({ title, detail, tone }) => (
        <div key={title + detail}>
          <dt data-tone={tone}>{title}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

function Story({ story, owner, waiting }: PetPage) {
  return (
    <div className={styles.story}>
      {story.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <p className={styles.owner}>
        <b>{owner.name}</b> {owner.line}
      </p>
      {owner.bio && <p className={styles.owner}>{owner.bio}</p>}
      {waiting && <p className={styles.waiting}>{waiting}</p>}
    </div>
  );
}

function Health({ health }: PetPage) {
  return (
    <div className={styles.health}>
      <b data-tone={health.tone}>{health.title}</b>
      {health.lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}

/**
 * One answer about the pet, on the paper it holds. Longer ones scroll inside it.
 * @param id what the thing that opened it points to
 * @param topic what was asked
 * @param label the question's name, read out with it
 */
export function PetNote({
  id,
  topic,
  label,
  page,
}: Readonly<{ id: string; topic: Topic; label: string; page: PetPage }>) {
  return (
    <div key={topic} id={id} className={styles.note} role="region" aria-label={label}>
      {/* Focusable so a long answer scrolls from the keyboard. */}
      <div className={styles.paper} tabIndex={0}>
        {topic === "story" && <Story {...page} />}
        {topic === "home" && (
          <>
            {page.fits && <p className={styles.fits}>{page.fits}</p>}
            <Facts facts={page.homeLife} />
          </>
        )}
        {topic === "care" && <Facts facts={page.dailyCare} paired />}
        {topic === "health" && <Health {...page} />}
      </div>
    </div>
  );
}
