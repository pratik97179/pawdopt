import { calm, liquid } from "@/ui/design-system/motion";

export { calm };

const OPEN_RADIUS = "1.875rem";
const EASE_IN = "cubic-bezier(.4,0,1,1)";
const EASE_STANDARD = "cubic-bezier(.4,0,.2,1)";

/** The card clipped down to exactly the pill's box. */
function pillClip(card: HTMLElement, pill: HTMLElement): string {
  const c = card.getBoundingClientRect();
  const p = pill.getBoundingClientRect();
  return `inset(${p.top - c.top}px ${c.right - p.right}px ${c.bottom - p.bottom}px ${p.left - c.left}px round ${p.height / 2}px)`;
}

const fullClip = `inset(0 0 0 0 round ${OPEN_RADIUS})`;

/**
 * Grows the card out of the pill, then lifts its contents in.
 * @param card the opened card
 * @param pill the pill it grows from
 * @param parts the card's sections, staggered in order
 */
export function growFrom(
  card: HTMLElement,
  pill: HTMLElement,
  parts: readonly HTMLElement[],
): void {
  if (calm()) return;
  card.animate([{ clipPath: pillClip(card, pill) }, { clipPath: fullClip }], {
    duration: 640,
    easing: liquid(),
  });
  riseIn(parts, 60);
}

/**
 * Shrinks the card back into the pill.
 * @returns resolves when the card can be removed
 */
export async function shrinkInto(
  card: HTMLElement,
  pill: HTMLElement,
): Promise<void> {
  if (calm()) return;
  await card.animate(
    [{ clipPath: fullClip }, { clipPath: pillClip(card, pill) }],
    { duration: 340, easing: EASE_STANDARD },
  ).finished;
}

/**
 * Fades and lifts elements in, one after another.
 * @param elements in stagger order
 * @param delay ms before the first one starts
 */
export function riseIn(elements: readonly Element[], delay = 60): void {
  if (calm()) return;
  elements.forEach((el, i) =>
    el.animate(
      [
        { opacity: 0, transform: "translateY(0.5rem)", filter: "blur(4px)" },
        { opacity: 1, transform: "none", filter: "none" },
      ],
      { duration: 460, delay: delay + i * 40, easing: liquid(), fill: "backwards" },
    ),
  );
}

/**
 * Lets list rows leave upward, blurring out, one after another.
 * @returns resolves once the last row is gone
 */
export async function leave(rows: readonly Element[]): Promise<void> {
  if (calm()) return;
  await Promise.all(
    rows.map(
      (row, i) =>
        row.animate(
          [
            { opacity: 1, transform: "none", filter: "none" },
            {
              opacity: 0,
              transform: "translateY(-0.375rem) scale(.98)",
              filter: "blur(3px)",
            },
          ],
          { duration: 180, delay: i * 25, easing: EASE_IN, fill: "forwards" },
        ).finished,
    ),
  );
}

/**
 * Springs an element from its old height to its current one.
 * @param el the element whose content just changed
 * @param from its height before the change, in px
 */
export function springHeight(el: HTMLElement, from: number): void {
  const to = el.offsetHeight;
  if (calm() || from === to) return;
  el.animate([{ height: `${from}px` }, { height: `${to}px` }], {
    duration: 560,
    easing: liquid(),
  });
}

/** Pops an element in from a smaller scale. */
export function popIn(el: Element): void {
  if (calm()) return;
  el.animate(
    [
      { transform: "scale(.6)", opacity: 0 },
      { transform: "none", opacity: 1 },
    ],
    { duration: 520, easing: liquid() },
  );
}
