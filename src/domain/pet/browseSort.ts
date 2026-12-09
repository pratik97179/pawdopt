export const BROWSE_SORTS = ["best", "nearest", "waiting", "newest"] as const;

export type BrowseSort = (typeof BROWSE_SORTS)[number];

export type Sortable = Readonly<{
  score: number;
  distanceKm: number;
  listedAt: number;
}>;

/**
 * Turns a pet into the number it sorts by; lower always comes first.
 * @param sort the chosen order
 * @param pet score, distance and listing time in epoch ms
 * @returns the ascending sort key
 */
export function sortKey(sort: BrowseSort, pet: Sortable): number {
  switch (sort) {
    case "best":
      return -pet.score;
    case "nearest":
      return pet.distanceKm;
    case "waiting":
      return pet.listedAt;
    case "newest":
      return -pet.listedAt;
  }
}
