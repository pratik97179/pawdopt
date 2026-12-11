import { NOTHING_SAVED, type SavedSearch } from "@/domain/matching/criteria";
import type { PetRepository, PetSummary } from "../../ports/PetRepository";
import { browsePets } from "./BrowsePets";

type Params = Readonly<Record<string, string | string[] | undefined>>;

type Photo = NonNullable<PetSummary["photo"]>;

/** Photos offered per choice, so a facet can show a different pet for each. */
const PHOTOS_PER_CHOICE = 8;

export type OptionPreview = Readonly<{
  total: number;
  photos: readonly Photo[];
}>;

/**
 * Shows what each filter choice would give before it is made: for every patch,
 * browse runs with the patch applied over the current query.
 * @param deps pet store
 * @param params the current URL query params
 * @param patches one set of params per choice, such as `{ age: "baby" }`
 * @param saved the viewer's saved answers and location
 * @returns per patch, in order, the pet count and the first pets' photos
 */
export async function previewBrowseOptions(
  deps: Readonly<{ pets: PetRepository }>,
  params: Params,
  patches: readonly Params[],
  saved: SavedSearch = NOTHING_SAVED,
): Promise<readonly OptionPreview[]> {
  const pages = await Promise.all(
    patches.map((patch) =>
      browsePets(deps, { ...params, ...patch, cursor: undefined }, saved),
    ),
  );
  return pages.map((page) =>
    page.ok
      ? {
          total: page.value.total,
          photos: page.value.items
            .flatMap(({ pet }) => (pet.photo ? [pet.photo] : []))
            .slice(0, PHOTOS_PER_CHOICE),
        }
      : { total: 0, photos: [] },
  );
}
