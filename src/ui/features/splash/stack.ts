import { BOUNCY, IN_OUT } from "./curves";

const SPEED_PX_PER_MS = 1.3;
const MIN_TRAVEL_MS = 380;
const MAX_TRAVEL_MS = 1300;
const STAGGER_MS = 50;
const WIPE_MS = 950;
const ZOOM_IN_FROM = 1.15;
const ZOOM_OUT_TO = 0.88;
const SHADE_PX = 56;
const CARD_TURN = -1;

/** The deck's three visible slots, top print last, as the deck draws them. */
const SLOTS = [
  { x: -1.25, y: -0.25, turn: -5, scale: 0.9 },
  { x: 1.5, y: -0.5, turn: 4, scale: 0.95 },
  { x: 0, y: 0, turn: -1, scale: 1 },
] as const;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const centreOf = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/**
 * The deck's slot for each print: the last three take the visible slots,
 * earlier ones sit under the back print.
 */
function slotFor(index: number, count: number) {
  return SLOTS[Math.max(0, SLOTS.length - (count - index))]!;
}

/**
 * Flies every print onto the deck's spot, stacked the way the deck stacks its
 * cards. All prints travel at one speed, so far ones take longer, and each
 * lands with a spring.
 * @param prints the splash prints, back to front
 * @param deck where the deck sits on the page
 */
export async function stackOnto(prints: readonly HTMLElement[], deck: DOMRect): Promise<void> {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const target = centreOf(deck);
  await Promise.all(
    prints.map((print, i) => {
      const slot = slotFor(i, prints.length);
      const from = centreOf(print.getBoundingClientRect());
      const dx = target.x + slot.x * rem - from.x;
      const dy = target.y + slot.y * rem - from.y;
      const fit = Math.min(deck.width / print.offsetWidth, deck.height / print.offsetHeight);
      const scale = fit * slot.scale;
      print.style.zIndex = String(i + 1);
      const travel = print.animate(
        [{}, { transform: `translate(${dx}px, ${dy}px) rotate(${slot.turn - CARD_TURN}deg) scale(${scale})`, boxShadow: "none" }],
        {
          duration: clamp(Math.hypot(dx, dy) / SPEED_PX_PER_MS, MIN_TRAVEL_MS, MAX_TRAVEL_MS),
          delay: i * STAGGER_MS,
          easing: BOUNCY,
          fill: "forwards",
        },
      );
      return travel.finished;
    }),
  );
}

type Point = Readonly<{ x: number; y: number }>;

/**
 * The part of the plane on one side of a 45° edge running top-left to
 * bottom-right, as a quad far bigger than the deck. The edge sits where
 * x − y = cut, so moving `cut` up sweeps it from bottom-left to top-right.
 * @param cut where the edge sits
 * @param box the deck's box
 * @param origin the clipped element's top-left, so points are in its own space
 * @param side -1 for the bottom-left part, 1 for the top-right part
 */
function half(cut: number, box: DOMRect, origin: Point, side: -1 | 1): string {
  const reach = (box.width + box.height) * 2;
  const top = box.top - reach;
  const bottom = box.bottom + reach;
  const onEdge = (y: number): Point => ({ x: cut + y, y });
  const out = (pt: Point): Point => ({ x: pt.x + side * reach, y: pt.y - side * reach });
  const a = onEdge(top);
  const b = onEdge(bottom);
  return `polygon(${[a, b, out(b), out(a)].map((pt) => `${pt.x - origin.x}px ${pt.y - origin.y}px`).join(", ")})`;
}

/** A strip straddling the edge, blurred into the shadow the incoming deck casts. */
function strip(cut: number, box: DOMRect): string {
  const reach = (box.width + box.height) * 2;
  const top = box.top - reach;
  const bottom = box.bottom + reach;
  const w = SHADE_PX / 2;
  return `polygon(${cut - w + top}px ${top}px, ${cut + w + top}px ${top}px, ${cut + w + bottom}px ${bottom}px, ${cut - w + bottom}px ${bottom}px)`;
}

/**
 * Wipes the splash stack off the deck along a diagonal running from bottom-left
 * to top-right. The real deck (pets, or the empty print) zooms in behind the
 * edge and casts a shadow on the stack's photos only, which zoom out as they go.
 * @param pile the clipped layer holding the splash prints
 * @param prints the layer inside it that zooms
 * @param shade the edge's shadow layer
 * @param deck the page's deck element
 * @param reveal makes the page's deck visible again
 */
export async function wipeTo(
  pile: HTMLElement,
  prints: HTMLElement,
  shade: HTMLElement,
  deck: HTMLElement,
  reveal: () => void,
): Promise<void> {
  const box = deck.getBoundingClientRect();
  const centre = centreOf(box);
  const pad = box.width * 0.35;
  const from = box.left - box.bottom - pad - SHADE_PX;
  const to = box.right - box.top + pad + SHADE_PX;
  const page = { x: 0, y: 0 };
  const own = { x: box.left, y: box.top };
  const timing = { duration: WIPE_MS, easing: IN_OUT, fill: "both" as const };
  const sweep = (clip: (cut: number) => string) => [{ clipPath: clip(from) }, { clipPath: clip(to) }];
  const zoom = (a: number, b: number) => [{ scale: String(a) }, { scale: String(b) }];

  const cards = Array.from(deck.children);
  const incoming = [
    deck.animate(sweep((cut) => half(cut, box, own, -1)), timing),
    ...cards.map((card) => card.animate(zoom(ZOOM_IN_FROM, 1), { ...timing, easing: BOUNCY })),
  ];
  reveal();
  prints.style.transformOrigin = `${centre.x}px ${centre.y}px`;
  const blur = shade.firstElementChild as HTMLElement;
  blur.style.clipPath = `inset(${box.top}px ${innerWidth - box.right}px ${innerHeight - box.bottom}px ${box.left}px round 0.375rem)`;
  shade.style.visibility = "visible";
  const outgoing = [
    pile.animate(sweep((cut) => half(cut, box, page, 1)), timing),
    shade.animate(sweep((cut) => half(cut, box, page, 1)), timing),
    (blur.firstElementChild as HTMLElement).animate(sweep((cut) => strip(cut, box)), timing),
    prints.animate(zoom(1, ZOOM_OUT_TO), timing),
  ];
  await Promise.all([...incoming, ...outgoing].map((a) => a.finished));
  incoming.forEach((a) => a.cancel());
}
