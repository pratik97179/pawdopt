import type { StickerName } from "@/ui/system/primitives/Sticker/names";

type Option = Readonly<{ value: string; label: string }>;

/** Value of the option that clears a filter. */
export const ANY = "any";

export const SPECIES: readonly (Option &
  Readonly<{ stickers: readonly StickerName[] }>)[] = [
  { value: ANY, label: "All", stickers: ["dog", "cat"] },
  { value: "dog", label: "Dogs", stickers: ["dog"] },
  { value: "cat", label: "Cats", stickers: ["cat"] },
];

export const AGES: readonly Option[] = [
  { value: "baby", label: "Under 1" },
  { value: "young", label: "1–3 yrs" },
  { value: "adult", label: "3–8 yrs" },
  { value: "senior", label: "8+ yrs" },
];

export const SIZES: readonly Option[] = [
  { value: "small", label: "Nugget" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Big floof" },
];

export const SEXES: readonly Option[] = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
];

export const TRAITS: readonly Readonly<{
  key: "kids" | "cats" | "dogs" | "flat";
  label: string;
}>[] = [
  { key: "kids", label: "Kids" },
  { key: "cats", label: "Cats" },
  { key: "dogs", label: "Dogs" },
  { key: "flat", label: "Flat life" },
];
