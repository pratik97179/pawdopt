import type { Box } from "./flipMotion";

const READABLE_PX = 280;
const BIG_PX = 380;
const SIDE_PX = 12;

/** Which side of the card keeps its place when the back needs more room. */
export type Anchor = "middle" | "bottom";

/**
 * Sizes the back to its content and works out where the open card goes: over its spot, wide
 * enough to read and inside the page's sides.
 * @param card the flyer
 * @param host the card's spot
 * @param anchor side that stays put as the card grows
 * @returns the spot and the open place, both in page px
 */
export function measure(card: HTMLElement, host: HTMLElement, anchor: Anchor): { from: Box; to: Box } {
  const spot = host.getBoundingClientRect();
  const from = { x: spot.left + scrollX, y: spot.top + scrollY, w: spot.width, h: spot.height };
  const page = document.documentElement.clientWidth;
  const w = Math.max(from.w, Math.min(READABLE_PX, page - SIDE_PX * 2));

  const back = card.querySelector<HTMLElement>('[data-part="back"]')!;
  card.toggleAttribute("data-big", w > BIG_PX);
  back.style.width = `${w}px`;
  back.style.height = "auto";
  const h = Math.max(from.h, back.offsetHeight);
  back.style.height = `${h}px`;

  const middle = from.x + from.w / 2 - w / 2;
  const x = Math.min(Math.max(middle, SIDE_PX), page - SIDE_PX - w);
  const y = from.y + (from.h - h) / (anchor === "bottom" ? 1 : 2);
  return { from, to: { x, y, w, h } };
}

/**
 * How far to move the open card so all of it is in view, clear of the bars its scroll margins allow for.
 * @param card the flyer
 * @param to the open place
 * @returns px to add to its top; negative moves up
 */
export function nudgeIntoView(card: HTMLElement, to: Box): number {
  const { scrollMarginTop, scrollMarginBottom } = getComputedStyle(card);
  const ceiling = scrollY + parseFloat(scrollMarginTop);
  const floor = scrollY + innerHeight - parseFloat(scrollMarginBottom);
  return Math.max(Math.min(to.y, floor - to.h), ceiling) - to.y;
}
