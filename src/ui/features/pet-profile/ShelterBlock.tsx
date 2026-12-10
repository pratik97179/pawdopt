import Link from "next/link";
import type { PetShelter } from "@/application/ports/PetRepository";
import { Avatar } from "@/ui/system/primitives/Avatar/Avatar";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Badge } from "@/ui/system/primitives/Badge/Badge";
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
          size="large"
        />
        <div>
          <Link href={`/shelters/${shelter.slug}`} className="type-headline">
            {shelter.name}
          </Link>
          <p className={styles.where}>
            {shelter.locality}, Bengaluru
            {shelter.verified && (
              <Badge tone="positive" icon="shield-check">
                Verified
              </Badge>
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
      <Action emphasis="secondary" icon="message" disabled>
        Message the shelter
      </Action>
      <p className={styles.hint}>Apply first to message</p>
    </section>
  );
}
