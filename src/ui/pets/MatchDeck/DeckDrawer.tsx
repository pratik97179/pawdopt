import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { fitTiles, WAITING_PILL_DAYS, type DeckCardData } from "./deckCard.utils";
import styles from "./DeckDrawer.module.css";

/**
 * Glass drawer with the pet's details that rises from the bottom of its
 * print and takes over the name, like the tray on a Pets tile. For screens that
 * cannot hover.
 * @param pet card content
 * @param open true while the drawer is up
 */
export function DeckDrawer({
  pet,
  open,
}: Readonly<{ pet: DeckCardData; open: boolean }>) {
  const tiles = fitTiles(pet);
  return (
    <div className={styles.clip}>
      <div className={styles.drawer} data-open={open || undefined}>
        <p className={styles.line}>
          <span className={styles.name} aria-hidden="true">
            {pet.name}
          </span>
          <span className={styles.facts}>{pet.distance}</span>
        </p>
        <p className={styles.facts}>{pet.about}</p>
        {pet.waitingDays >= WAITING_PILL_DAYS && (
          <p className={styles.facts}>
            <b>{pet.waitingDays} days</b> waiting for a home
          </p>
        )}
        {tiles.length > 0 && (
          <ul aria-label="Why it fits" className={styles.traits}>
            {tiles.map(({ reason, icon }) => (
              <li key={reason}>
                <Icon name={icon} size={16} />
                {reason}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
