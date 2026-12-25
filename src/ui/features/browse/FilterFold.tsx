"use client";

import { ClearFilters } from "./ClearFilters";
import type { FilterPreviews } from "./filterFacets";
import styles from "./FilterFold.module.css";
import { StripFilters } from "./StripFilters";

/**
 * A second torn paper behind the strip that swings down with every filter on it.
 * Small screens only; wide ones have the filters in the strip.
 * @param id for the button that opens it
 * @param open whether it hangs below the strip
 * @param previews pet count per filter choice
 * @param total pets the current filters show
 */
export function FilterFold({
  id,
  open,
  previews,
  total,
}: Readonly<{
  id: string;
  open: boolean;
  previews: FilterPreviews;
  total: number;
}>) {
  return (
    <div id={id} className={styles.fold} data-open={open || undefined} inert={!open}>
      <div className={styles.swing}>
        <div className={styles.paper} role="group" aria-label="Filters">
          <div className={styles.filters}>
            <StripFilters stacked previews={previews} total={total} />
          </div>
          <div className={styles.clear}>
            <ClearFilters />
          </div>
        </div>
      </div>
    </div>
  );
}
