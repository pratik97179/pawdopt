import type { PetProfile } from "@/application/ports/PetRepository";
import { profilePhotoUrl } from "@/domain/user/profilePhoto";
import { Avatar } from "@/ui/system/primitives/Avatar/Avatar";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Badge } from "@/ui/system/primitives/Badge/Badge";
import { Reveal } from "@/ui/system/foundations/motion/Reveal";
import styles from "./OwnerBlock.module.css";

/** Who listed the pet, tagged when they foster. Messaging opens only after an application. */
export function OwnerBlock({
  owner,
  area,
}: Readonly<Pick<PetProfile, "owner" | "area">>) {
  return (
    <Reveal>
      <section className={styles.block} aria-labelledby="owner-title">
        <h2 id="owner-title" className="text-subheading">
          Listed by
        </h2>
        <div className={styles.host}>
          <Avatar
            name={owner.name}
            src={profilePhotoUrl(owner.photoKey)}
            size="large"
          />
          <div>
            <p className={styles.name}>{owner.name}</p>
            <p className={styles.where}>
              {area.name === area.city ? area.city : `${area.name}, ${area.city}`}
              {owner.isFoster && (
                <Badge tone="positive" icon="paw">
                  Foster
                </Badge>
              )}
            </p>
          </div>
        </div>
        {owner.bio && <p className={styles.bio}>{owner.bio}</p>}
        {owner.rehomed > 0 && (
          <dl className={styles.facts}>
            <div>
              <dt>Pets rehomed on Pawdopt</dt>
              <dd>{owner.rehomed}</dd>
            </div>
          </dl>
        )}
        <Action emphasis="secondary" icon="message" disabled>
          Message {owner.name}
        </Action>
        <p className={styles.hint}>Apply first to message</p>
      </section>
    </Reveal>
  );
}
