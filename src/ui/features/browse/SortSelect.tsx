"use client";

import type { BrowseSort } from "@/domain/pet/browseSort";
import { Select } from "@/ui/design-system/primitives/Select";

const OPTIONS: readonly { value: BrowseSort; label: string }[] = [
  { value: "best", label: "Best fit" },
  { value: "nearest", label: "Nearest" },
  { value: "waiting", label: "Longest waiting" },
  { value: "newest", label: "Newest" },
];

/**
 * Sort order picker; best fit is offered only when the viewer's home answers are known.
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
    <Select
      label="Sort by"
      options={OPTIONS.filter((o) => fitAvailable || o.value !== "best")}
      value={value}
      onChange={(e) => onChange(e.target.value as BrowseSort)}
    />
  );
}
