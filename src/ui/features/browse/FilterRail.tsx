"use client";

import { StickyPanel } from "@/ui/design-system/layout/StickyPanel";
import { FilterPanel } from "./FilterPanel";
import styles from "./FilterRail.module.css";
import { useFilterParams } from "./useFilterParams";

/** Sticky left rail with every filter; hidden below bp-medium where the sheet takes over. */
export function FilterRail() {
  const { query, count, setFilter, clear } = useFilterParams();
  return (
    <div className={styles.rail}>
      <StickyPanel label="Filters">
        <FilterPanel
          query={query}
          count={count}
          onChange={setFilter}
          onClear={clear}
        />
      </StickyPanel>
    </div>
  );
}
