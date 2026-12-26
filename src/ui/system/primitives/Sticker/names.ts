export const ageStickers = ["baby", "young", "adult", "senior"] as const;

export const sizeStickers = ["small", "medium", "large"] as const;

export const petStickers = ["dog", "cat", "girl", "boy"] as const;

export const natureStickers = [
  "playful",
  "cuddly",
  "calm",
  "curious",
  "shy",
  "independent",
] as const;

export const homeStickers = [
  "kids",
  "adults",
  "flat",
  "garden",
  "few",
  "most",
  "place",
] as const;

export const actionStickers = ["heart", "no"] as const;

export const placeStickers = [
  "applications",
  "messages",
  "profile",
  "list",
  "settings",
  "door",
] as const;

/** Blank name tags, one for each colour a person can get. */
export const tagStickers = ["tag-ember", "tag-moss", "tag-sky", "tag-plum"] as const;

export const toolStickers = ["tape-case", "rack", "rosette"] as const;

/** Who goes to each kind of place on the map. */
export const mapStickers = ["pair", "patient", "shopper"] as const;

/** One drawing for each sample pet, in `public/stickers/pets`. */
export const portraitStickers = [
  "pets/bao",
  "pets/biscuit",
  "pets/bruno",
  "pets/calico",
  "pets/cloud",
  "pets/coco",
  "pets/juniper",
  "pets/luna",
  "pets/marmalade",
  "pets/moti",
  "pets/pair",
  "pets/pepper",
  "pets/raja",
  "pets/saffron",
  "pets/spotted",
  "pets/tango",
  "pets/tara",
  "pets/toffee",
  "pets/ziggy",
] as const;

export type StickerName =
  | (typeof ageStickers)[number]
  | (typeof sizeStickers)[number]
  | (typeof petStickers)[number]
  | (typeof natureStickers)[number]
  | (typeof homeStickers)[number]
  | (typeof actionStickers)[number]
  | (typeof placeStickers)[number]
  | (typeof tagStickers)[number]
  | (typeof toolStickers)[number]
  | (typeof mapStickers)[number]
  | (typeof portraitStickers)[number];
