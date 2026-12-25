import { Action } from "@/ui/system/primitives/Action/Action";
import { PetPrint } from "@/ui/pets/PetPrint/PetPrint";
import type { LeadSpot } from "@/ui/pets/LeadPhoto/lead";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { WAITING_PILL_DAYS, fitReasons, type DeckCardData } from "./deckCard.utils";
import styles from "./CardFace.module.css";

/**
 * What is printed on a deck card: the picture, name and distance. Open, the
 * picture gives way to breed and age, a link to the profile, fit reasons with
 * their stickers and the days waiting.
 * @param pet card content
 * @param turn tilt in degrees
 * @param open shows the details
 * @param blank leaves the name out, for a card lying under another
 * @param spot set on the live card, whose photo can lead into the pet's page
 * @param priority load the picture first
 * @param onToggle called when the card is clicked; without it the card is only a picture
 * @param onProfile called as the profile link is followed
 */
export function CardFace({
  pet,
  turn = 0,
  open = false,
  blank = false,
  spot,
  priority,
  onToggle,
  onProfile,
}: Readonly<{
  pet: DeckCardData;
  turn?: number;
  open?: boolean;
  blank?: boolean;
  spot?: LeadSpot;
  priority?: boolean;
  onToggle?: () => void;
  onProfile?: () => void;
}>) {
  const reasons = fitReasons(pet);
  return (
    <PetPrint
      pet={pet}
      spot={spot}
      turn={turn}
      priority={priority}
      sizes="(width >= 64rem) 27rem, 21rem"
    >
      <div className={styles.title} data-blank={blank || undefined}>
        <h2>{pet.name}</h2>
        <span>{pet.distance}</span>
      </div>
      {onToggle && (
        <button
          type="button"
          className={styles.flip}
          aria-expanded={open}
          aria-label={`More about ${pet.name}, ${pet.about}`}
          onClick={onToggle}
        />
      )}
      <div className={styles.more} data-open={open || undefined} inert={!open}>
        <div className={styles.details}>
          <div className={styles.about}>
            <p>{pet.about}</p>
            <span className={styles.profile}>
              <Action
                href={`/pets/${pet.id}`}
                size="small"
                aria-label={`${pet.name}'s profile`}
                onClick={onProfile}
              >
                Profile
              </Action>
            </span>
          </div>
          {reasons.length > 0 && (
            <ul aria-label="Why it fits" className={styles.reasons}>
              {reasons.map(({ reason, sticker }) => (
                <li key={reason}>
                  <Sticker name={sticker} size={40} />
                  {reason}
                </li>
              ))}
            </ul>
          )}
        </div>
        {pet.waitingDays >= WAITING_PILL_DAYS && (
          <p className={styles.wait}>
            {pet.waitingDays} days waiting
            <span className={styles.home}> for a home</span>
          </p>
        )}
      </div>
    </PetPrint>
  );
}
