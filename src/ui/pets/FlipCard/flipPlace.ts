import type { Box } from "./flipMotion";

const BIG_PX = 380;

/** Which side of the card keeps its place when the back needs more room. */
export type Anchor = "middle" | "bottom";

/**
 * Works out where the turned card lies: on its spot and as large as it. A back too tall for a
 * wide, low card is set smaller, and only if that does not fit either is the card taller.
 * @param card the flyer
 * @param host the card's spot
 * @param anchor side that stays put as the card grows
 * @returns the spot and the turned card's place, both in page px
 */
export function measure(card: HTMLElement, host: HTMLElement, anchor: Anchor): { from: Box; to: Box } {
  const spot = host.getBoundingClientRect();
  const from = { x: spot.left + scrollX, y: spot.top + scrollY, w: spot.width, h: spot.height };

  const back = card.querySelector<HTMLElement>('[data-part="back"]')!;
  card.toggleAttribute("data-big", from.w > BIG_PX);
  back.style.width = `${from.w}px`;
  back.style.height = "auto";
  back.removeAttribute("data-low");
  back.toggleAttribute("data-low", back.offsetHeight > from.h);
  const h = Math.max(from.h, back.offsetHeight);
  back.style.height = `${h}px`;

  const y = from.y + (from.h - h) / (anchor === "bottom" ? 1 : 2);
  return { from, to: { ...from, y, h } };
}
