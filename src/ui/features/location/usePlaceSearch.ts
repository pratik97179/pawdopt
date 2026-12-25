"use client";

import { useEffect, useState } from "react";
import type { GeoPoint } from "@/domain/geo/haversine";
import { searchPlaces, type PlaceResult } from "./mapbox";

const DEBOUNCE_MS = 150;

export type PlaceSearch = Readonly<{
  results: readonly PlaceResult[];
  /** The text the results belong to, so stale results are never shown as fresh. */
  answered: string;
  failed: boolean;
}>;

const EMPTY: PlaceSearch = { results: [], answered: "", failed: false };

/**
 * Searches areas as the adopter types, dropping answers they have typed past.
 * @param text the search box's text
 * @param near the point to rank results around; none searches India, biggest cities first
 * @returns the latest results and the text they answer
 */
export function usePlaceSearch(text: string, near?: GeoPoint): PlaceSearch {
  const [search, setSearch] = useState(EMPTY);
  const query = text.trim();
  const { lat, lng } = near ?? {};

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchPlaces(
        query,
        lat === undefined || lng === undefined ? undefined : { lat, lng },
        controller.signal,
      ).then(
        (results) => setSearch({ results, answered: query, failed: false }),
        () => {
          if (!controller.signal.aborted) {
            setSearch({ results: [], answered: query, failed: true });
          }
        },
      );
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, lat, lng]);

  return query ? search : EMPTY;
}
