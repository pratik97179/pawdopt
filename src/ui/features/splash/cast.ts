import type { StickerName } from "@/ui/system/primitives/Sticker/names";

/** Where a sticker lies, from the screen's middle in vw and vh, and how wide it is in rem. */
type Spot = readonly [x: number, y: number, width: number];

type Member = Readonly<{ name: StickerName; turn: number; wide: Spot; narrow: Spot }>;

/** The pets round the title, in the order they appear. */
export const CAST: readonly Member[] = [
  { name: "pets/juniper", turn: -8, wide: [-33, -27, 14], narrow: [-25, -37, 9] },
  { name: "pets/luna", turn: 6, wide: [32, -28, 13], narrow: [26, -32, 8.6] },
  { name: "pets/pepper", turn: 7, wide: [-36, 25, 13.5], narrow: [-27, 17, 8.6] },
  { name: "pets/tango", turn: -7, wide: [35, 24, 14], narrow: [25, 33, 9] },
  { name: "pets/ziggy", turn: 5, wide: [-11, -34, 12], narrow: [20, -15, 8] },
  { name: "pets/calico", turn: -5, wide: [12, 33, 13], narrow: [-20, 37, 9] },
  { name: "pets/bao", turn: -6, wide: [-13, 33, 14], narrow: [-24, -17, 9] },
  { name: "pets/cloud", turn: 8, wide: [11, -35, 11], narrow: [27, 14.5, 7.6] },
];
