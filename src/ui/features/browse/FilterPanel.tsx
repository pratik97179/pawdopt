"use client";

import type { BrowseQuery } from "@/application/dto/browsePets";
import { Button } from "@/ui/design-system/primitives/Button";
import { Checkbox } from "@/ui/design-system/primitives/Checkbox";
import { SegmentedControl } from "@/ui/design-system/primitives/SegmentedControl";
import { Select } from "@/ui/design-system/primitives/Select";
import styles from "./FilterPanel.module.css";
import type { FilterKey } from "./useFilterParams";

const ANY = "any";

const SPECIES = [
  { value: ANY, label: "Any" },
  { value: "dog", label: "Dogs" },
  { value: "cat", label: "Cats" },
];

const AGES = [
  { value: ANY, label: "Any age" },
  { value: "baby", label: "Puppy or kitten (under 1)" },
  { value: "young", label: "Young (1–3 years)" },
  { value: "adult", label: "Adult (3–8 years)" },
  { value: "senior", label: "Senior (8+ years)" },
];

const SIZES = [
  { value: ANY, label: "Any size" },
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

const SEXES = [
  { value: ANY, label: "Any" },
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
];

const DISTANCES = [
  { value: ANY, label: "Any" },
  { value: "5", label: "5" },
  { value: "10", label: "10" },
  { value: "25", label: "25" },
];

const TRAITS = [
  { key: "kids", label: "Kids" },
  { key: "cats", label: "Cats" },
  { key: "dogs", label: "Dogs" },
] as const;

type Props = Readonly<{
  query: BrowseQuery;
  count: number;
  onChange: (key: FilterKey, value: string | undefined) => void;
  onClear: () => void;
}>;

/**
 * Every browse filter as one form; shown in the left rail and in the sheet.
 * @param query current filters
 * @param count how many filters are set
 * @param onChange sets a filter, or clears it when the value is undefined
 * @param onClear resets all filters
 */
export function FilterPanel({ query, count, onChange, onClear }: Props) {
  const pick = (key: FilterKey) => (value: string) =>
    onChange(key, value === ANY ? undefined : value);
  const flag = (key: FilterKey) => (checked: boolean) =>
    onChange(key, checked ? "1" : undefined);

  return (
    <div className={styles.panel}>
      <SegmentedControl
        label="Species"
        segments={SPECIES}
        value={query.species ?? ANY}
        onChange={pick("species")}
      />
      <Select
        label="Age"
        options={AGES}
        value={query.age ?? ANY}
        onChange={(e) => pick("age")(e.target.value)}
      />
      <Select
        label="Size"
        options={SIZES}
        value={query.size ?? ANY}
        onChange={(e) => pick("size")(e.target.value)}
      />
      <Select
        label="Sex"
        options={SEXES}
        value={query.sex ?? ANY}
        onChange={(e) => pick("sex")(e.target.value)}
      />
      <fieldset className={styles.group}>
        <legend className="type-footnote">Good with</legend>
        {TRAITS.map(({ key, label }) => (
          <Checkbox
            key={key}
            label={label}
            checked={query[key] === true}
            onChange={(e) => flag(key)(e.target.checked)}
          />
        ))}
      </fieldset>
      <Checkbox
        label="Flat-friendly"
        checked={query.flat === true}
        onChange={(e) => flag("flat")(e.target.checked)}
      />
      <div className={styles.group}>
        <span className="type-footnote" aria-hidden="true">
          Distance (km)
        </span>
        <SegmentedControl
          label="Distance in km"
          segments={DISTANCES}
          value={query.radius ? String(query.radius) : ANY}
          onChange={pick("radius")}
        />
      </div>
      <Checkbox
        label="Include reserved"
        checked={query.reserved === true}
        onChange={(e) => flag("reserved")(e.target.checked)}
      />
      {count > 0 && (
        <Button variant="ghost" onClick={onClear}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
