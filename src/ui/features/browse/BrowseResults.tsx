"use client";

import { BROWSE_PAGE_SIZE } from "@/application/dto/browsePets";
import { EmptyState } from "@/ui/design-system/patterns/EmptyState";
import { PetTile, type PetTileData } from "@/ui/design-system/patterns/PetTile";
import { Button } from "@/ui/design-system/primitives/Button";
import styles from "./BrowseResults.module.css";
import { useFilterParams } from "./useFilterParams";

const EAGER_TILES = 6;

/**
 * Count line, the tile grid and "Show more"; with no results, an empty state that clears the filters.
 * @param pets tiles for the current page
 * @param total pets matching the filters
 * @param hasMore whether more pets follow the page
 */
export function BrowseResults({
  pets,
  total,
  hasMore,
}: Readonly<{
  pets: readonly PetTileData[];
  total: number;
  hasMore: boolean;
}>) {
  const { clear, showMore, pending } = useFilterParams();

  if (total === 0) {
    return (
      <EmptyState
        message="No pets match those filters."
        action={{ label: "Clear filters", onClick: clear }}
      />
    );
  }

  return (
    <div className={styles.results} aria-busy={pending}>
      <p role="status" className="type-body">
        {total === 1 ? "1 pet" : `${total} pets`}
      </p>
      <ul className={styles.grid}>
        {pets.map((pet, i) => (
          <li key={pet.id}>
            <PetTile pet={pet} priority={i < EAGER_TILES} />
          </li>
        ))}
      </ul>
      {hasMore && (
        <Button
          variant="secondary"
          loading={pending}
          onClick={() => showMore(pets.length + BROWSE_PAGE_SIZE)}
        >
          Show more
        </Button>
      )}
    </div>
  );
}
