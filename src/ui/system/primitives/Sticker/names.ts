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

export type StickerName =
  | (typeof ageStickers)[number]
  | (typeof sizeStickers)[number]
  | (typeof petStickers)[number]
  | (typeof natureStickers)[number]
  | (typeof homeStickers)[number]
  | (typeof actionStickers)[number];
