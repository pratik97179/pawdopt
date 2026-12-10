import type { PetProfile } from "@/application/ports/PetRepository";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { needs, pronouns, traits } from "./profileCopy";
import styles from "./ProfileSections.module.css";

/** Why the pet fits the viewer's home, or what it is like when nothing is known about them. */
export function FitSection({
  pet,
  fitReasons,
}: Readonly<{ pet: PetProfile; fitReasons: readonly string[] }>) {
  const fits = fitReasons.length > 0;
  return (
    <section className={styles.block} aria-labelledby="fit-title">
      <h2 id="fit-title" className="type-title-3">
        {fits
          ? `Why ${pronouns(pet.sex).subject} fits your home`
          : `What ${pet.name} is like`}
      </h2>
      {fits && (
        <ul className={styles.reasons}>
          {fitReasons.map((reason) => (
            <li key={reason}>
              <Icon name="check" size={16} />
              {reason}
            </li>
          ))}
        </ul>
      )}
      <ul className={styles.traits}>
        {traits(pet).map(({ icon, title, detail }) => (
          <li key={title}>
            <Icon name={icon} />
            <div>
              <b>{title}</b>
              <span>{detail}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The shelter's story, one paragraph per blank-line break. */
export function StorySection({ pet }: Readonly<{ pet: PetProfile }>) {
  if (!pet.story.trim()) return null;
  return (
    <section className={styles.block} aria-labelledby="story-title">
      <h2 id="story-title" className="type-title-3">
        {pronouns(pet.sex).possessive} story
      </h2>
      <div className={styles.prose}>
        {pet.story.split(/\n{2,}/).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}

/** Energy, exercise, grooming and time alone as bars. */
export function NeedsSection({ pet }: Readonly<{ pet: PetProfile }>) {
  return (
    <section className={styles.block} aria-labelledby="needs-title">
      <h2 id="needs-title" className="type-title-3">
        Energy and needs
      </h2>
      <ul className={styles.needs}>
        {needs(pet).map(({ label, level, value }) => (
          <li key={label}>
            <span>{label}</span>
            <span
              className={styles.bar}
              role="meter"
              aria-label={label}
              aria-valuemin={1}
              aria-valuemax={5}
              aria-valuenow={level}
              aria-valuetext={value}
            >
              <i style={{ width: `${level * 20}%` }} />
            </span>
            <span className={styles.value}>{value}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
