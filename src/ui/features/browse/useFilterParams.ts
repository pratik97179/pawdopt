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
 * @returns the parsed query, the active filter count, setters and a pending flag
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

  const setFilter = useCallback(
    (key: FilterKey, value: string | undefined) =>
      replace((params) => {
        if (value === undefined) params.delete(key);
        else params.set(key, value);
        params.delete("limit");
      }),
    [replace],
  );

  const clear = useCallback(
    () =>
      replace((params) => {
        FILTER_KEYS.forEach((key) => params.delete(key));
        params.delete("limit");
      }),
    [replace],
  );

  const showMore = useCallback(
    (limit: number) => replace((params) => params.set("limit", String(limit))),
    [replace],
  );

  return {
    query,
    count: activeFilterCount(query),
    pending,
    setFilter,
    clear,
    showMore,
  };
}
