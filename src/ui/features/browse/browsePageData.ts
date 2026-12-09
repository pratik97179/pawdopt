import type { BrowseSort } from "@/domain/pet/browseSort";
import type { PetTileData } from "@/ui/design-system/patterns/PetTile";

export type BrowsePageData = Readonly<{
  total: number;
  pets: readonly PetTileData[];
  nextCursor: string | null;
  sort: BrowseSort;
  fitAvailable: boolean;
}>;

export type MorePetsResult =
  | Readonly<{
      ok: true;
      pets: readonly PetTileData[];
      nextCursor: string | null;
    }>
  | Readonly<{ ok: false; message: string }>;

export type LoadMorePets = (
  params: Readonly<Record<string, string | string[] | undefined>>,
  cursor: string,
) => Promise<MorePetsResult>;
