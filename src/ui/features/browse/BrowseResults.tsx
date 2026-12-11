"use client";

import { useEffect, useRef, useState } from "react";
import type { BrowseSort } from "@/domain/pet/browseSort";
import { EmptyState } from "@/ui/system/compositions/EmptyState/EmptyState";
import { PetTile } from "@/ui/design-system/patterns/PetTile";
import { Dropdown } from "@/ui/system/compositions/Dropdown/Dropdown";
import type { Choice } from "@/ui/system/compositions/choice";
import { Action } from "@/ui/system/primitives/Action/Action";
import styles from "./BrowseResults.module.css";
import type { BrowsePageData, LoadMorePets } from "./browsePageData";
import { useFilterParams } from "./useFilterParams";

const EAGER_TILES = 6;

const SORTS: readonly Choice<BrowseSort>[] = [
  { value: "best", label: "Best fit" },
  { value: "nearest", label: "Nearest" },
  { value: "waiting", label: "Longest waiting" },
  { value: "newest", label: "Newest" },
];

type Params = Readonly<Record<string, string | string[] | undefined>>;

/**
 * Count line, sort select, the tile grid and "Show more"; with no results, an
 * empty state that clears the filters. "Show more" appends the next page and
 * moves focus to its first tile. Mount it with a key that changes with the
 * query so a new query starts from the first page.
 * @param page first page of tiles with total, cursor and sort
 * @param params the URL query params, sent back when loading more
 * @param loadMore loads the page after a cursor
 */
export function BrowseResults({
  page,
  params,
  loadMore,
}: Readonly<{ page: BrowsePageData; params: Params; loadMore: LoadMorePets }>) {
  const { clear, count, setSort, pending } = useFilterParams();
  const [pets, setPets] = useState(page.pets);
  const [cursor, setCursor] = useState(page.nextCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  const focusIndex = useRef<number | null>(null);

  useEffect(() => {
    if (focusIndex.current === null) return;
    grid.current?.querySelectorAll("a")[focusIndex.current]?.focus();
    focusIndex.current = null;
  }, [pets]);

  if (page.total === 0) {
    return (
      <EmptyState message="Not a whisker matches those filters.">
        <Action emphasis="secondary" onClick={clear}>
          Clear filters
        </Action>
      </EmptyState>
    );
  }

  const showMore = async () => {
    if (!cursor) return;
    setLoading(true);
    setError(null);
    const result = await loadMore(params, cursor);
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    focusIndex.current = pets.length;
    setPets([...pets, ...result.pets]);
    setCursor(result.nextCursor);
  };

  const sort: BrowseSort = page.sort;

  return (
    <div className={styles.results} aria-busy={pending}>
      <div className={styles.toolbar}>
        <div className={styles.count}>
          <p role="status" className="type-body">
            {page.total === 1 ? "1 pet" : `${page.total} pets`}
          </p>
          {count > 0 && (
            <button type="button" className={styles.clear} onClick={clear}>
              Clear filters
            </button>
          )}
        </div>
        <Dropdown
          aria-label="Sort by"
          size="compact"
          choices={SORTS.filter((s) => page.fitAvailable || s.value !== "best")}
          value={sort}
          onValueChange={setSort}
        />
      </div>
      <ul ref={grid} className={styles.grid} data-sort={sort}>
        {pets.map((pet, i) => (
          <li key={pet.id}>
            <PetTile pet={pet} priority={i < EAGER_TILES} />
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="type-body">
          {error}
        </p>
      )}
      {cursor && (
        <Action emphasis="secondary" pending={loading} onClick={showMore}>
          Show more
        </Action>
      )}
    </div>
  );
}
