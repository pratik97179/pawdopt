import type { AwaySpan, HomeKind, Household } from "@/domain/matching/criteria";
import type { StickerName } from "@/ui/system/primitives/Sticker/names";

type Answer = HomeKind | Household | AwaySpan;

type Look = Readonly<{
  sticker: StickerName;
  /** how it reads inside the sentence */
  words: string;
  /** how it reads on its own */
  brief: string;
}>;

/** The doodle and words of every answer about the adopter's home. */
export const LOOKS: Record<Answer, Look> = {
  flat: { sticker: "flat", words: "a flat", brief: "Flat" },
  house: { sticker: "garden", words: "a house with a garden", brief: "Garden" },
  adults: { sticker: "adults", words: "just adults", brief: "Adults" },
  kids: { sticker: "kids", words: "kids", brief: "Kids" },
  cat: { sticker: "cat", words: "a cat", brief: "Cat" },
  dog: { sticker: "dog", words: "another dog", brief: "Dog" },
  few_hours: { sticker: "few", words: "a few hours", brief: "Few hours" },
  most_of_day: { sticker: "most", words: "most of the day", brief: "Most of day" },
};
