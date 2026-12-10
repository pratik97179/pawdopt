"use client";

import type { BrowseSort } from "@/domain/pet/browseSort";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import styles from "./SortSelect.module.css";

const OPTIONS: readonly { value: BrowseSort; label: string }[] = [
  { value: "best", label: "Best fit" },
  { value: "nearest", label: "Nearest" },
  { value: "waiting", label: "Longest waiting" },
  { value: "newest", label: "Newest" },
];

/**
 * Small inline sort picker on a native select labelled "Sort by"; best fit is offered
 * only when the viewer's home answers are known.
 * @param value the order in effect
 * @param fitAvailable whether best fit can be computed
 * @param onChange called with the chosen order
 */
export function SortSelect({
  value,
  fitAvailable,
  onChange,
}: Readonly<{
  value: BrowseSort;
  fitAvailable: boolean;
  onChange: (sort: BrowseSort) => void;
}>) {
  return (
    <span className={styles.wrap}>
      <select
        aria-label="Sort by"
        className={styles.select}
        value={value}
        onChange={(e) => onChange(e.target.value as BrowseSort)}
      >
        {OPTIONS.filter((o) => fitAvailable || o.value !== "best").map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon name="chevron-down" size={14} />
    </span>
  );
}
