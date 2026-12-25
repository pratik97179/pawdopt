import type { DeckCardData } from "@/ui/pets/MatchDeck/deckCard.utils";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { MeetSticker } from "./MeetSticker";
import styles from "./PetName.module.css";
import { units } from "./units";

const WIDTH = 340;
/** Name size when it is short, and the smallest a long one gets before it wraps. */
const LARGEST = 80;
const SMALLEST = 40;
/** Average width of a bold letter against its size. */
const LETTER = 0.56;

/**
 * Who the pet in the middle is and what to do about it, exactly as tall as the photo beside it.
 * @param pet the pet
 * @param onMeet called as the pet's page is opened
 * @param onPass called when the pet is passed on
 * @param onKeep called when the pet is hearted
 */
export function PetName({
  pet,
  onMeet,
  onPass,
  onKeep,
}: Readonly<{
  pet: DeckCardData;
  onMeet: () => void;
  onPass: () => void;
  onKeep: () => void;
}>) {
  const size = Math.min(
    LARGEST,
    Math.max(SMALLEST, WIDTH / (pet.name.length * LETTER)),
  );
  return (
    <div className={styles.block} data-clear>
      <div>
        <h2 className={styles.name} style={{ fontSize: units(size) }}>
          {pet.name}
        </h2>
        <p className={styles.about}>
          {pet.breed}, {pet.distanceShort.replace("<", "under ")} away
        </p>
      </div>
      <MeetSticker
        id={pet.id}
        name={pet.name}
        species={pet.species}
        href={`/pets/${pet.id}`}
        onFollow={onMeet}
      />
      <div className={styles.acts}>
        <button type="button" className={styles.act} aria-label={`Pass on ${pet.name}`} title="Not for me" onClick={onPass}>
          <Sticker name="no" sizes="5rem" />
        </button>
        <button type="button" className={styles.act} aria-label={`Heart ${pet.name}`} title="Heart" onClick={onKeep}>
          <Sticker name="heart" sizes="5rem" />
        </button>
      </div>
    </div>
  );
}
