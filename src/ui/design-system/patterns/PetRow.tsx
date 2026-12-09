import Link from "next/link";
import Image from "next/image";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { Icon } from "../icons/Icon";
import type { DeckCardData } from "./MatchDeck/deckCard.utils";
import styles from "./PetRow.module.css";

/**
 * Compact pet link: small rounded photo, name, one reason and the distance.
 * @param pet pet content; only the first reason shows
 */
export function PetRow({ pet }: Readonly<{ pet: DeckCardData }>) {
  const reason = pet.reasons[0];
  return (
    <Link href={`/pets/${pet.id}`} className={styles.row}>
      <span className={styles.photo}>
        {pet.photo && (
          <Image
            src={photoVariantPath(pet.photo.pathBase, 320)}
            alt={pet.photo.alt}
            fill
            sizes="72px"
            className={styles.img}
          />
        )}
      </span>
      <span className={styles.text}>
        <span className="type-title-3">{pet.name}</span>
        {reason && (
          <span className={styles.reason}>
            <Icon name="check" size={16} />
            {reason}
          </span>
        )}
        <span className={styles.distance}>{pet.distance}</span>
      </span>
    </Link>
  );
}
