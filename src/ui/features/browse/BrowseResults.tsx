"use client";

import {
  startTransition,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { EmptyState } from "@/ui/system/compositions/EmptyState/EmptyState";
import { PetTile } from "@/ui/pets/PetTile/PetTile";
import { ItemTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { Action } from "@/ui/system/primitives/Action/Action";
import styles from "./BrowseResults.module.css";
import type { BrowsePageData, LoadMorePets } from "./browsePageData";
import { useFilterParams } from "./useFilterParams";

const EAGER_TILES = 6;

type Params = Readonly<Record<string, string | string[] | undefined>>;

type Loaded = Readonly<{
  /** The query result these pets grew from. */
  page: BrowsePageData;
  pets: BrowsePageData["pets"];
  cursor: BrowsePageData["nextCursor"];
  error: string | null;
}>;

const firstPage = (page: BrowsePageData): Loaded => ({
  page,
  pets: page.pets,
  cursor: page.nextCursor,
  error: null,
});

/**
 * The tile grid and "Show more"; with no results, an
 * empty state that clears the filters. "Show more" appends the next page and
 * moves focus to its first tile. A new query starts from its first page again,
 * and pets that stay glide to their new places.
 * @param page first page of tiles with total, cursor and sort
 * @param params the URL query params, sent back when loading more
 * @param loadMore loads the page after a cursor
 */
export function BrowseResults({
  page,
  params,
  loadMore,
}: Readonly<{ page: BrowsePageData; params: Params; loadMore: LoadMorePets }>) {
  const { clear, pending } = useFilterParams();
  const [loaded, setLoaded] = useState(() => firstPage(page));
  const [loading, startLoading] = useTransition();
  const { pets, cursor, error } =
    loaded.page === page ? loaded : firstPage(page);
  const grid = useRef<HTMLUListElement>(null);
  const focusIndex = useRef<number | null>(null);

  useEffect(() => {
    if (focusIndex.current === null) return;
    grid.current?.querySelectorAll("a")[focusIndex.current]?.focus();
    focusIndex.current = null;
  }, [pets]);

  if (page.total === 0) {
    return (
      <EmptyState
        as="h2"
        message="Not a whisker matches those filters."
        detail="Loosen one, or start again with everyone."
        sticker="curious"
      >
        <Action onClick={clear}>
          Clear filters
        </Action>
      </EmptyState>
    );
  }

  const showMore = () => {
    if (!cursor) return;
    startLoading(async () => {
      const result = await loadMore(params, cursor);
      // React ends the transition at the await, so the update needs its own.
      startTransition(() => {
        if (!result.ok) {
          setLoaded({ page, pets, cursor, error: result.message });
          return;
        }
        focusIndex.current = pets.length;
        setLoaded({
          page,
          pets: [...pets, ...result.pets],
          cursor: result.nextCursor,
          error: null,
        });
      });
    });
  };

  return (
    <div className={styles.results} aria-busy={pending}>
      <ul ref={grid} className={styles.grid} data-sort={page.sort}>
        {pets.map((pet, i) => (
          <ItemTransition key={pet.id}>
            <li>
              <PetTile pet={pet} index={i} spot="list" priority={i < EAGER_TILES} />
            </li>
          </ItemTransition>
        ))}
      </ul>
      {error && (
        <p role="alert" className="text-body">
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
