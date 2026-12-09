import { Button } from "@/ui/design-system/primitives/Button";
import { PetRow } from "@/ui/design-system/patterns/PetRow";
import type { DeckCardData } from "@/ui/design-system/patterns/MatchDeck/deckCard.utils";
import styles from "./AlsoGoodFit.module.css";

/**
 * "Also a good fit": the next matches as rows in two columns, and a link to every pet.
 * Renders nothing when there are no further matches.
 * @param pets matches after the deck's first four
 * @param browseHref pet list link carrying the current criteria
 */
export function AlsoGoodFit({
  pets,
  browseHref,
}: Readonly<{ pets: readonly DeckCardData[]; browseHref: string }>) {
  if (pets.length === 0) return null;
  return (
    <section aria-labelledby="also-good-fit" className={styles.section}>
      <h2 id="also-good-fit" className="type-title-2">
        Also a good fit
      </h2>
      <ul className={styles.list}>
        {pets.map((pet) => (
          <li key={pet.id}>
            <PetRow pet={pet} />
          </li>
        ))}
      </ul>
      <Button href={browseHref} variant="secondary">
        Browse every pet
      </Button>
    </section>
  );
}
