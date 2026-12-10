"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useOptimistic, useTransition } from "react";
import {
  activeFilterCount,
  FILTER_KEYS,
  parseBrowseQuery,
  type BrowseQuery,
} from "@/application/dto/browsePets";

export type FilterKey = (typeof FILTER_KEYS)[number];

/**
 * Browse filters held in the URL query, edited with router.replace. A change
 * shows at once: the query is optimistic until the navigation lands, so
 * controls never wait on the server to reflect what was picked.
 * @returns the parsed query, the active filter count, setters (one key or
 *   several at once) and a pending flag
 */
export function useFilterParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [search, showSearch] = useOptimistic(searchParams.toString());

  const query: BrowseQuery = useMemo(
    () => parseBrowseQuery(Object.fromEntries(new URLSearchParams(search))),
    [search],
  );

  const replace = useCallback(
    (change: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(search);
      change(params);
      const next = params.toString();
      startTransition(() => {
        showSearch(next);
        router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
      });
    },
    [pathname, router, search, showSearch],
  );

  const setFilters = useCallback(
    (changes: Partial<Record<FilterKey, string | undefined>>) =>
      replace((params) => {
        for (const [key, value] of Object.entries(changes)) {
          if (value === undefined) params.delete(key);
          else params.set(key, value);
        }
      }),
    [replace],
  );

  const setFilter = useCallback(
    (key: FilterKey, value: string | undefined) => setFilters({ [key]: value }),
    [setFilters],
  );

  const clear = useCallback(
    () =>
      replace((params) => {
        FILTER_KEYS.forEach((key) => params.delete(key));
      }),
    [replace],
  );

  const setSort = useCallback(
    (sort: string) => replace((params) => params.set("sort", sort)),
    [replace],
  );

  return {
    query,
    count: activeFilterCount(query),
    pending,
    setFilter,
    setFilters,
    clear,
    setSort,
  };
}
