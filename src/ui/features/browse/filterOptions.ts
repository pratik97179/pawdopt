import type { IconName } from "@/ui/system/primitives/Icon/names";
import type { Choice } from "@/ui/system/compositions/choice";

/** Value of the option that clears a filter. */
export const ANY = "any";

export const SPECIES: readonly Choice<string>[] = [
  { value: ANY, label: "All", icon: "paw" },
  { value: "dog", label: "Dogs", icon: "dog" },
  { value: "cat", label: "Cats", icon: "cat" },
];

export const AGES: readonly Choice<string>[] = [
  { value: ANY, label: "Any age", icon: "grid" },
  { value: "baby", label: "Under 1", icon: "sprout" },
  { value: "young", label: "1–3 yrs", icon: "leaf" },
  { value: "adult", label: "3–8 yrs", icon: "sun" },
  { value: "senior", label: "8+ yrs", icon: "senior" },
];

export const SIZES: readonly Choice<string>[] = [
  { value: ANY, label: "Any" },
  { value: "small", label: "Nugget" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Big floof" },
];

export const SEXES: readonly Choice<string>[] = [
  { value: ANY, label: "Any sex" },
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
];

export const DISTANCES: readonly Choice<string>[] = [
  { value: ANY, label: "Any" },
  { value: "5", label: "5 km" },
  { value: "10", label: "10 km" },
  { value: "25", label: "25 km" },
];

export const TRAITS: readonly Readonly<{
  key: "kids" | "cats" | "dogs" | "flat";
  label: string;
  icon: IconName;
}>[] = [
  { key: "kids", label: "Kids", icon: "kids" },
  { key: "cats", label: "Cats", icon: "cat" },
  { key: "dogs", label: "Dogs", icon: "dog" },
  { key: "flat", label: "Flat life", icon: "flat" },
];

/**
 * Label of the chosen option, or null when the filter is not set.
 * @param options the filter's options
 * @param value the current value, undefined when unset
 */
export function chosenLabel(
  options: readonly Choice<string>[],
  value: string | number | undefined,
): string | null {
  if (value === undefined) return null;
  return options.find((option) => option.value === String(value))?.label ?? null;
}
