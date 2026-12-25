import type { AwaySpan, HomeKind, Household } from "@/domain/matching/criteria";
import type { StickerChoice } from "@/ui/system/compositions/burst/StickerOptions";
import type { StickerName } from "@/ui/system/primitives/Sticker/names";

type Answer = HomeKind | Household | AwaySpan;

type Look = Readonly<{
  sticker: StickerName;
  /** how it reads inside the sentence */
  words: string;
  /** how it is lettered beside its doodle, where there is less room */
  lettered: string;
}>;

/** The doodle and words of every answer about the adopter's home. */
export const LOOKS: Record<Answer, Look> = {
  flat: { sticker: "flat", words: "a flat", lettered: "A flat" },
  house: { sticker: "garden", words: "a house with a garden", lettered: "House, garden" },
  adults: { sticker: "adults", words: "just adults", lettered: "just adults" },
  kids: { sticker: "kids", words: "kids", lettered: "kids" },
  cat: { sticker: "cat", words: "a cat", lettered: "a cat" },
  dog: { sticker: "dog", words: "another dog", lettered: "another dog" },
  few_hours: { sticker: "few", words: "a few hours", lettered: "a few hours" },
  most_of_day: { sticker: "most", words: "most of the day", lettered: "most of the day" },
};

/** Every answer to one question, ready for a sticker picker. */
export const choicesOf = <K extends Answer>(keys: readonly K[]): StickerChoice<K>[] =>
  keys.map((value) => ({
    value,
    label: LOOKS[value].words,
    sticker: LOOKS[value].sticker,
  }));
