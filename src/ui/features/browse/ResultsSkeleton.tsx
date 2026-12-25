import { PetTileSkeleton } from "@/ui/pets/PetTile/PetTileSkeleton";
import { Tape } from "@/ui/system/primitives/Tape/Tape";
import styles from "./BrowseResults.module.css";
import shelf from "./NearbyShelf.module.css";

const SHELF_TILES = 8;
const TILES = 9;

const blanks = (count: number) =>
  Array.from({ length: count }, (_, i) => (
    <li key={i}>
      <PetTileSkeleton index={i} />
    </li>
  ));

/** The closest pets' shelf and the grid under it, with every card blank while the pets load. */
export function ResultsSkeleton() {
  return (
    <>
      <div className={shelf.shelf}>
        <div className={shelf.head}>
          <Tape tint="sand" turn={-1}>
            Closest to you
          </Tape>
        </div>
        <ul className={shelf.row}>{blanks(SHELF_TILES)}</ul>
      </div>
      <div className={styles.results}>
        <ul className={styles.grid}>{blanks(TILES)}</ul>
      </div>
    </>
  );
}
