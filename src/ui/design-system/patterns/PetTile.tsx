import Image from "next/image";
import Link from "next/link";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { Pill } from "../primitives/Pill";
import styles from "./PetTile.module.css";

export type PetTileData = Readonly<{
  id: string;
  name: string;
  detail: string;
  distance: string;
  reserved: boolean;
  photo: Readonly<{ pathBase: string; alt: string }> | null;
}>;

/**
 * Photo-first pet link for browse results: photo, name, breed and age, distance.
 * @param pet tile content
 * @param priority load the photo eagerly for tiles above the fold
 */
export function PetTile({
  pet,
  priority = false,
}: Readonly<{ pet: PetTileData; priority?: boolean }>) {
  return (
    <Link href={`/pets/${pet.id}`} className={styles.tile}>
      <span className={styles.photo}>
        {pet.photo && (
          <Image
            src={photoVariantPath(pet.photo.pathBase, 800)}
            alt={pet.photo.alt}
            fill
            sizes="(min-width: 64rem) 22vw, (min-width: 48rem) 30vw, 46vw"
            priority={priority}
            className={styles.img}
          />
        )}
        {pet.reserved && (
          <span className={styles.badge}>
            <Pill variant="warm">Reserved</Pill>
          </span>
        )}
      </span>
      <span className={styles.text}>
        <span className="type-title-3">{pet.name}</span>
        <span className={styles.detail}>{pet.detail}</span>
        <span className={styles.detail}>{pet.distance}</span>
      </span>
    </Link>
  );
}
