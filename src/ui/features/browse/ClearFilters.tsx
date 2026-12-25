"use client";

import { DoodleWord, press } from "@/ui/system/primitives/DoodleWord/DoodleWord";
import { useFilterParams } from "./useFilterParams";

/** A drawn cross that lets go of every filter; nothing while none is set. */
export function ClearFilters() {
  const { count, clear } = useFilterParams();
  if (count === 0) return null;
  return (
    <button type="button" className={press} aria-label="Clear filters" onClick={clear}>
      <DoodleWord sticker="no" tint="pencil">
        Clear
      </DoodleWord>
    </button>
  );
}
