"use client";

import { useState } from "react";
import { Sheet } from "@/ui/design-system/patterns/Sheet";
import { Button } from "@/ui/design-system/primitives/Button";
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
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Filters
        {count > 0 && (
          <span className={styles.count} aria-label={`${count} active`}>
            {count}
          </span>
        )}
      </Button>
      <Sheet open={open} title="Filters" onClose={() => setOpen(false)}>
        <div className={styles.body}>
          <FilterPanel
            query={query}
            count={count}
            onChange={setFilter}
            onClear={clear}
          />
          <Button block loading={pending} onClick={() => setOpen(false)}>
            {`Show ${total} ${total === 1 ? "pet" : "pets"}`}
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
