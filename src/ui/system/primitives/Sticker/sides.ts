import type { StickerName } from "./names";

/**
 * Empty room left and right of each drawing, as fractions of the square it is shown in. Words set
 * beside a doodle use it to sit against the drawing instead of the square.
 */
export const stickerSides: Readonly<
  Partial<Record<StickerName, readonly [left: number, right: number]>>
> = {
  adult: [0.14, 0.138],
  adults: [0.115, 0.105],
  applications: [0.124, 0.124],
  baby: [0.198, 0.098],
  boy: [0.138, 0.135],
  calm: [0.1, 0.08],
  cat: [0.142, 0.14],
  cuddly: [0.09, 0.083],
  curious: [0.03, 0.065],
  dog: [0.048, 0.048],
  door: [0.043, 0.043],
  few: [0.138, 0.14],
  flat: [0.185, 0.182],
  garden: [0.065, 0.077],
  girl: [0.237, 0.235],
  heart: [0.14, 0.14],
  independent: [0.172, 0.005],
  kids: [0.19, 0.193],
  large: [0.077, 0.08],
  list: [0.021, 0.021],
  medium: [0.022, 0.08],
  messages: [0.0, 0.0],
  most: [0.14, 0.138],
  no: [0.19, 0.188],
  place: [0.223, 0.22],
  playful: [0.048, 0.015],
  profile: [0.141, 0.141],
  rack: [0.02, 0.02],
  rosette: [0.142, 0.142],
  senior: [0.138, 0.14],
  settings: [0.0, 0.0],
  shy: [0.075, 0.065],
  small: [0.102, 0.098],
  "tag-ember": [0.102, 0.102],
  "tag-moss": [0.102, 0.102],
  "tag-plum": [0.102, 0.102],
  "tag-sky": [0.102, 0.102],
  "tape-case": [0.0, 0.0],
  young: [0.155, 0.15],
};
