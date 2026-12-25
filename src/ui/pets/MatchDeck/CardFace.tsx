import { IconAction } from "@/ui/system/primitives/IconAction/IconAction";
import { PetPrint } from "@/ui/pets/PetPrint/PetPrint";
import type { LeadSpot } from "@/ui/pets/LeadPhoto/lead";
import type { DeckCardData } from "./deckCard.utils";
import styles from "./CardFace.module.css";

const LONG_NAME = 12;

/**
 * What is printed on a deck card: the picture, and name, breed and distance on one
 * line. On phones a small sticker shows that the card turns over.
 * @param pet card content
 * @param turn tilt in degrees
 * @param blank leaves the words out, for a card lying under another
 * @param spot set on the live card, whose photo can lead into the pet's page
 * @param priority load the picture first
 */
export function CardFace({
  pet,
  turn = 0,
  blank = false,
  spot,
  priority,
}: Readonly<{
  pet: DeckCardData;
  turn?: number;
  blank?: boolean;
  spot?: LeadSpot;
  priority?: boolean;
}>) {
  return (
    <PetPrint
      pet={pet}
      spot={spot}
      turn={turn}
      priority={priority}
      sizes="(width >= 64rem) 27rem, 21rem"
    >
      <div
        className={styles.title}
        data-blank={blank || undefined}
        data-long={pet.name.length > LONG_NAME || undefined}
      >
        <h2>{pet.name}</h2>
        <span className={styles.breed}>{pet.breed}</span>
        <span>
          {pet.distanceShort}
          <span className={styles.away}> away</span>
        </span>
      </div>
      {!blank && (
        <span className={styles.turn} aria-hidden="true" inert>
          <IconAction icon="undo" label="Turn the card over" size="small" tint="sky" />
        </span>
      )}
    </PetPrint>
  );
}
