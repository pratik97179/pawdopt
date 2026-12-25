"use client";

import { useState } from "react";
import { Sheet } from "@/ui/system/compositions/Sheet/Sheet";
import { Action } from "@/ui/system/primitives/Action/Action";
import { DoodleWord, press } from "@/ui/system/primitives/DoodleWord/DoodleWord";
import { Count } from "@/ui/system/primitives/Count/Count";
import type { FilterPreviews } from "./filterFacets";
import { FilterPanel } from "./FilterPanel";
import styles from "./FilterSheet.module.css";
import { useFilterParams } from "./useFilterParams";

/**
 * "Filters" button with the active count and a sheet holding the filters.
 * Hidden on wide screens, where the strip shows them.
 * @param previews pet count per filter choice
 * @param total pets matching the current filters, shown on the apply button
 */
export function FilterSheet({
  previews,
  total,
}: Readonly<{ previews: FilterPreviews; total: number }>) {
  const [open, setOpen] = useState(false);
  const { count, pending } = useFilterParams();

  return (
    <div className={styles.entry}>
      <button
        type="button"
        className={press}
        aria-haspopup="dialog"
        aria-label={count > 0 ? `Filters, ${count} active` : "Filters"}
        onClick={() => setOpen(true)}
      >
        <DoodleWord sticker="rack" tint="sage" count={count}>
          Filters
        </DoodleWord>
      </button>
      <Sheet open={open} title="Filters" onOpenChange={setOpen}>
        <div className={styles.body}>
          <FilterPanel previews={previews} />
          <div className={styles.apply}>
            <Action fit="fill" onClick={() => setOpen(false)}>
              <span className={styles.show} data-pending={pending || undefined}>
                Show <Count value={total} /> {total === 1 ? "pet" : "pets"}
              </span>
            </Action>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
