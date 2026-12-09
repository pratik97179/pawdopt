import { cookies } from "next/headers";
import { getActor } from "@/composition/auth";
import { loadMatchCriteria } from "@/composition/criteria";
import { browsePets } from "@/composition/discovery";
import {
  CRITERIA_COOKIE,
  decodeCriteria,
} from "@/ui/features/discover/criteriaCookie";
import { toTile } from "@/ui/features/browse/petTile";
import type { BrowsePageData } from "@/ui/features/browse/browsePageData";

export type BrowseParams = Readonly<
  Record<string, string | string[] | undefined>
>;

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
  const [actor, cookieStore] = await Promise.all([getActor(), cookies()]);
  const saved =
    (await loadMatchCriteria(actor)) ??
    decodeCriteria(cookieStore.get(CRITERIA_COOKIE)?.value);
  const result = await browsePets(params, saved);
  if (!result.ok) return { ok: false, message: result.error.message };
  const { total, items, nextCursor, sort, fitAvailable } = result.value;
  return {
    ok: true,
    page: { total, pets: items.map(toTile), nextCursor, sort, fitAvailable },
  };
}
