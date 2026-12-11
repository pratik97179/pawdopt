import { browsePets, previewBrowseOptions } from "@/composition/discovery";
import { viewerSearch } from "../viewer";
import { toTile } from "@/ui/features/browse/petTile";
import type { BrowsePageData } from "@/ui/features/browse/browsePageData";
import {
  ALL_CHOICES,
  toFilterPreviews,
  type FilterPreviews,
} from "@/ui/features/browse/filterFacets";

export type BrowseParams = Readonly<
  Record<string, string | string[] | undefined>
>;

/**
 * Previews every filter-row choice against the current query.
 * @param params raw URL query params
 * @returns pet count and a photo per choice
 */
export async function loadFilterPreviews(
  params: BrowseParams,
): Promise<FilterPreviews> {
  const patches = ALL_CHOICES.map((c) => ({ [c.param]: c.value }));
  const previews = await previewBrowseOptions(
    params,
    patches,
    await viewerSearch(),
  );
  return toFilterPreviews(previews);
}

/**
 * Runs browse for the signed-in or guest viewer and shapes the page for the UI.
 * @param params raw URL query params, with `cursor` for pages after the first
 * @returns tiles, total, next cursor, sort and whether best fit is offered; or an error message
 */
export async function loadBrowse(
  params: BrowseParams,
): Promise<
  { ok: true; page: BrowsePageData } | { ok: false; message: string }
> {
  const result = await browsePets(params, await viewerSearch());
  if (!result.ok) return { ok: false, message: result.error.message };
  const { total, items, nextCursor, sort, fitAvailable } = result.value;
  return {
    ok: true,
    page: { total, pets: items.map(toTile), nextCursor, sort, fitAvailable },
  };
}
