"use client";

import type { BrowseSort } from "@/domain/pet/browseSort";
import type { StickerChoice } from "@/ui/system/compositions/burst/StickerOptions";
import { FacetChoice } from "@/ui/system/compositions/FacetChoice/FacetChoice";
import { Flow } from "@/ui/system/foundations/motion/Flow";
import { Count } from "@/ui/system/primitives/Count/Count";
import { DoodleWord, press } from "@/ui/system/primitives/DoodleWord/DoodleWord";
import type { BrowsePageData } from "./browsePageData";
import type { FilterPreviews } from "./filterFacets";
import { FilterSheet } from "./FilterSheet";
import styles from "./ListStrip.module.css";
import { StripFilters } from "./StripFilters";
import { useFilterParams } from "./useFilterParams";

const SORTS: readonly StickerChoice<BrowseSort>[] = [
  { value: "best", label: "Best fit", sticker: "rosette" },
  { value: "nearest", label: "Nearest", sticker: "place" },
  { value: "waiting", label: "Longest waiting", sticker: "most" },
  { value: "newest", label: "Newest", sticker: "baby" },
];

/**
 * A torn paper strip holding everything about the list under it: how many
 * pets it has, its filters and its order. Wide screens show each filter; small
 * ones show a single Filters doodle that opens them in a sheet.
 * @param page the first page of results, for the total and the order
 * @param previews pet count per filter choice
 */
export function ListStrip({
  page,
  previews,
}: Readonly<{ page: BrowsePageData; previews: FilterPreviews }>) {
  const { query, count, clear, setSort } = useFilterParams();

  return (
    <div className={styles.strip} role="group" aria-label="Filter and sort">
      <div className={styles.found}>
        <p role="status" className={styles.count}>
          <b>
            <Count value={page.total} />
          </b>{" "}
          {page.total === 1 ? "pet" : "pets"}
        </p>
        {count > 0 && (
          <button
            type="button"
            className={`${press} ${styles.clear}`}
            aria-label="Clear filters"
            onClick={clear}
          >
            <DoodleWord sticker="no" tint="pencil">
              Clear
            </DoodleWord>
          </button>
        )}
      </div>
      <Flow>
        <div className={styles.sets}>
          <FilterSheet previews={previews} total={page.total} />
          <StripFilters previews={previews} total={page.total} />
          <FacetChoice
            label="Sort by"
            question="Who comes first?"
            sticker="rosette"
            tint="peach"
            choices={SORTS.filter((s) => page.fitAvailable || s.value !== "best")}
            summarize={([sort]) =>
              sort!.value === "waiting" ? "Waiting" : sort!.label
            }
            value={query.sort ?? page.sort}
            onValueChange={(sort: BrowseSort | null) => sort && setSort(sort)}
          />
        </div>
      </Flow>
    </div>
  );
}
