import Link from "next/link";
import type { PetShelter } from "@/application/ports/PetRepository";
import { Icon } from "@/ui/design-system/icons/Icon";
import { Avatar } from "@/ui/design-system/primitives/Avatar";
import { Button } from "@/ui/design-system/primitives/Button";
import { Pill } from "@/ui/design-system/primitives/Pill";
import { replyLabel } from "./profileCopy";
import styles from "./ShelterBlock.module.css";

/** Who listed the pet. Messaging opens only after an application. */
export function ShelterBlock({ shelter }: Readonly<{ shelter: PetShelter }>) {
  return (
    <section className={styles.block} aria-labelledby="shelter-title">
      <h2 id="shelter-title" className="type-title-3">
        Listed by
      </h2>
      <div className={styles.host}>
        <Avatar
          name={shelter.name}
          src={shelter.logoPath ?? undefined}
          size={64}
        />
        <div>
          <Link href={`/shelters/${shelter.slug}`} className="type-headline">
            {shelter.name}
          </Link>
          <p className={styles.where}>
            {shelter.locality}, Bengaluru
            {shelter.verified && (
              <Pill variant="positive" icon="shield-check">
                Verified
              </Pill>
            )}
          </p>
        </div>
      </div>
      <dl className={styles.facts}>
        <div>
          <dt>Typical reply</dt>
          <dd>{replyLabel(shelter.typicalReplyHours)}</dd>
        </div>
        <div>
          <dt>Adoptions on Pawdopt</dt>
          <dd>{shelter.adoptions}</dd>
        </div>
      </dl>
      <Button variant="secondary" disabled>
        <Icon name="message" size={16} />
        Message the shelter
      </Button>
      <p className={styles.hint}>Apply first to message</p>
    </section>
  );
}
