"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useTransition } from "react";
import {
  activeFilterCount,
  FILTER_KEYS,
  parseBrowseQuery,
  type BrowseQuery,
} from "@/application/dto/browsePets";

export type FilterKey = (typeof FILTER_KEYS)[number];

/**
 * Browse filters held in the URL query, edited with router.replace.
 * @returns the parsed query, the active filter count, setters (one key or
 *   several at once) and a pending flag
 */
export function useFilterParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const query: BrowseQuery = useMemo(
    () => parseBrowseQuery(Object.fromEntries(searchParams)),
    [searchParams],
  );

  const replace = useCallback(
    (change: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams);
      change(params);
      const search = params.toString();
      startTransition(() =>
        router.replace(search ? `${pathname}?${search}` : pathname, {
          scroll: false,
        }),
      );
    },
    [pathname, router, searchParams],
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
