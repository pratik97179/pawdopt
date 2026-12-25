import { pinTones } from "@/ui/system/primitives/Pin/Pin";

const TURNS = [-0.6, 1.3, -0.7, 1.9, -2, 0.8, 1.5, -1.2, 0.5] as const;
const PIN_SHIFTS = [0, 5, -6, 3, -3] as const;

const cycle = <T,>(list: readonly T[], at: number) => list[at % list.length]!;

/**
 * How a card hangs on the board, the same before and after its pet loads.
 * @param index place in its row or grid
 * @returns the card's tilt, and its pin's colour and place
 */
export function tileLook(index: number) {
  return {
    tilt: cycle(TURNS, index),
    pin: { tone: cycle(pinTones, index * 3 + 1), shift: cycle(PIN_SHIFTS, index) },
  };
}
