"use server";

import type { MorePetsResult } from "@/ui/features/browse/browsePageData";
import { loadBrowse, type BrowseParams } from "./loadBrowse";

/**
 * Loads the page of pets after a cursor for "Show more".
 * @param params the page's URL query params
 * @param cursor opaque cursor from the previous page
 * @returns the next tiles and cursor, or an error message
 */
export async function loadMorePets(
  params: BrowseParams,
  cursor: string,
): Promise<MorePetsResult> {
  const result = await loadBrowse({ ...params, cursor });
  if (!result.ok) return result;
  return {
    ok: true,
    pets: result.page.pets,
    nextCursor: result.page.nextCursor,
  };
}
