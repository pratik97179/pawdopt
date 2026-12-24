"use client";

import { useState } from "react";
import { Sheet } from "@/ui/system/compositions/Sheet/Sheet";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Count } from "@/ui/system/primitives/Count/Count";
import { FilterPanel } from "./FilterPanel";
import styles from "./FilterSheet.module.css";
import { useFilterParams } from "./useFilterParams";

/**
 * "Filters" button with the active count and a sheet holding the filters.
 * Hidden from bp-medium, where the rail shows them.
 * @param total pets matching the current filters, shown on the apply button
 */
export function FilterSheet({ total }: Readonly<{ total: number }>) {
  const [open, setOpen] = useState(false);
  const { query, count, pending, setFilter, clear } = useFilterParams();

  return (
    <div className={styles.bar}>
      <Action emphasis="secondary" onClick={() => setOpen(true)}>
        Filters
        {count > 0 && (
          <span className={styles.count} aria-label={`${count} active`}>
            {count}
          </span>
        )}
      </Action>
      <Sheet open={open} title="Filters" onOpenChange={setOpen}>
        <div className={styles.body}>
          <FilterPanel
            query={query}
            count={count}
            onChange={setFilter}
            onClear={clear}
          />
          <Action fit="fill" onClick={() => setOpen(false)}>
            <span className={styles.show} data-pending={pending || undefined}>
              Show <Count value={total} /> {total === 1 ? "pet" : "pets"}
            </span>
          </Action>
        </div>
      </Sheet>
    </div>
  );
}
