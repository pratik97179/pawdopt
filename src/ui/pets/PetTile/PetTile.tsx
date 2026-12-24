"use client";

import Image from "next/image";
import Link from "next/link";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { LeadPhoto } from "@/ui/pets/LeadPhoto/LeadPhoto";
import { setLead, type LeadSpot } from "@/ui/pets/LeadPhoto/lead";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import type { IconName } from "@/ui/system/primitives/Icon/names";
import styles from "./PetTile.module.css";

export type TileTrait = "kids" | "cats" | "dogs" | "flat";

export type PetTileData = Readonly<{
  id: string;
  name: string;
  age: string | null;
  detail: string;
  distance: string;
  distanceShort: string;
  reserved: boolean;
  waitingDays: number;
  goodWith: readonly TileTrait[];
  photo: Readonly<{ pathBase: string; alt: string }> | null;
}>;

const LONG_WAIT_DAYS = 100;

const TRAIT: Record<TileTrait, Readonly<{ icon: IconName; label: string }>> = {
  kids: { icon: "kids", label: "Kids" },
  cats: { icon: "cat", label: "Cats" },
  dogs: { icon: "dog", label: "Dogs" },
  flat: { icon: "flat", label: "Flats" },
};

/**
 * Photo-first pet link: the photo with the name and age on it. Hover or keyboard focus
 * slides up a glass tray: name, breed and age, then good-with icons, distance and days
 * waiting, one line each. Reserved pets, and pets waiting 100+ days, get a glass chip.
 * @param pet tile content
 * @param spot which part of the page the tile is in, so its photo can lead into the pet's page
 * @param priority load the photo eagerly for tiles above the fold
 * @param sizes the photo's rendered width hint for responsive images
 */
export function PetTile({
  pet,
  spot,
  priority = false,
  sizes = "(min-width: 64rem) 22vw, (min-width: 48rem) 30vw, 46vw",
}: Readonly<{
  pet: PetTileData;
  spot: LeadSpot;
  priority?: boolean;
  sizes?: string;
}>) {
  const flag = pet.reserved
    ? "Reserved"
    : pet.waitingDays >= LONG_WAIT_DAYS
      ? `${pet.waitingDays} days waiting`
      : null;
  return (
    <Link
      href={`/pets/${pet.id}`}
      className={styles.tile}
      onClick={({ currentTarget }) => setLead(pet.id, spot, currentTarget)}
    >
      {pet.photo && (
        <LeadPhoto petId={pet.id} spot={spot}>
          <Image
            src={photoVariantPath(pet.photo.pathBase, 800)}
            alt={pet.photo.alt}
            fill
            sizes={sizes}
            priority={priority}
            className={styles.img}
          />
        </LeadPhoto>
      )}
      {flag && (
        <span className={styles.flag} data-reserved={pet.reserved || undefined}>
          {flag}
        </span>
      )}
      <span className={styles.base} aria-hidden="true">
        <span className={styles.name}>{pet.name}</span>
        <span className={styles.meta}>
          {[pet.age, pet.distance].filter(Boolean).join(" · ")}
        </span>
      </span>
      <span className={styles.more}>
        <span className={styles.line}>
          <span className={styles.title}>{pet.name}</span>
          <span className={styles.go} aria-hidden="true">
            <Icon name="arrow-right" size={14} />
          </span>
        </span>
        <span className={styles.detail}>{pet.detail}</span>
        <span className={styles.foot}>
          {pet.goodWith.length > 0 && (
            <span className={styles.traits}>
              <span className={styles.visuallyHidden}>Good with</span>
              {pet.goodWith.map((trait) => (
                <span
                  key={trait}
                  title={`Good with ${TRAIT[trait].label.toLowerCase()}`}
                >
                  <Icon name={TRAIT[trait].icon} size={16} />
                  <span className={styles.visuallyHidden}>
                    {TRAIT[trait].label}
                  </span>
                </span>
              ))}
            </span>
          )}
          <span className={styles.facts}>
            {pet.distanceShort} · <b>{pet.waitingDays} days</b>
            <span className={styles.waiting}> waiting</span>
          </span>
        </span>
      </span>
    </Link>
  );
}
