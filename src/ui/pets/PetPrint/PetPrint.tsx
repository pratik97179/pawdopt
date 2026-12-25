import Image from "next/image";
import type { ReactNode } from "react";
import type { Species } from "@/domain/pet/Pet";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { LeadPhoto } from "@/ui/pets/LeadPhoto/LeadPhoto";
import type { LeadSpot } from "@/ui/pets/LeadPhoto/lead";
import type { PinTone } from "@/ui/system/primitives/Pin/Pin";
import { Print } from "@/ui/system/primitives/Print/Print";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { portraitOf } from "./portraits";
import styles from "./PetPrint.module.css";

export type PrintedPet = Readonly<{
  id: string;
  species: Species;
  photo: Readonly<{ pathBase: string; alt: string; ratio?: number }> | null;
}>;

/**
 * A pet as a photo card: its own photo, or a sticker of it on the bare
 * card when it has none.
 * @param pet whose card it is
 * @param spot where on the page the card is, so its photo can lead into the pet's page
 * @param sizes rendered width hint for the picture
 * @param priority load the photo first, for a card in view from the start
 * @param turn tilt in degrees
 * @param pin colour of the pin; unpinned when omitted
 * @param pinShift px the pin sits off the middle
 * @param flag short paper label over the picture's lower corner
 * @param children caption under the picture
 */
export function PetPrint({
  pet,
  spot,
  sizes,
  priority = false,
  children,
  ...card
}: Readonly<{
  pet: PrintedPet;
  spot?: LeadSpot;
  sizes: string;
  priority?: boolean;
  turn?: number;
  pin?: PinTone;
  pinShift?: number;
  flag?: ReactNode;
  children?: ReactNode;
}>) {
  const portrait = portraitOf(pet.species, pet.photo?.pathBase);
  if (portrait || !pet.photo) {
    return (
      <Print
        {...card}
        mat="plain"
        media={<Sticker name={portrait ?? pet.species} sizes={sizes} />}
      >
        {children}
      </Print>
    );
  }
  const photo = (
    <Image
      className={styles.photo}
      src={photoVariantPath(pet.photo.pathBase, 800)}
      alt={pet.photo.alt}
      fill
      sizes={sizes}
      priority={priority}
      draggable={false}
      data-lead
    />
  );
  return (
    <Print
      {...card}
      media={
        spot ? (
          <LeadPhoto petId={pet.id} spot={spot}>
            {photo}
          </LeadPhoto>
        ) : (
          photo
        )
      }
    >
      {children}
    </Print>
  );
}
