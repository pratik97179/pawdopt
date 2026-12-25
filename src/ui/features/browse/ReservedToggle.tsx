"use client";

import { DoodleWord, press } from "@/ui/system/primitives/DoodleWord/DoodleWord";
import { useFilterParams } from "./useFilterParams";

/**
 * A clipboard doodle that also lets pets someone has already reserved into the list.
 * @param stacked the word stands under the doodle
 */
export function ReservedToggle({ stacked }: Readonly<{ stacked?: boolean }>) {
  const { query, setFilter } = useFilterParams();
  const on = query.reserved === true;
  return (
    <button
      type="button"
      className={press}
      aria-pressed={on}
      aria-label="Include reserved"
      onClick={() => setFilter("reserved", on ? undefined : "1")}
    >
      <DoodleWord sticker="applications" tint="lilac" stacked={stacked} chosen={on}>
        Reserved
      </DoodleWord>
    </button>
  );
}
