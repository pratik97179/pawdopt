/** True when the adopter asked the system for less motion. */
export const calm = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The `--ease-liquid` spring curve, read from the token. */
export const liquid = () =>
  getComputedStyle(document.documentElement)
    .getPropertyValue("--ease-liquid")
    .trim() || "ease-out";

const SUCK = "cubic-bezier(.5,0,.75,0)";

/** Transform that puts an element's centre on a point, shrunk. */
function fromPoint(el: Element, x: number, y: number): string {
  const b = el.getBoundingClientRect();
  return `translate(${x - (b.left + b.width / 2)}px, ${y - (b.top + b.height / 2)}px) scale(.3)`;
}

const centre = (r: DOMRect) => [r.left + r.width / 2, r.top + r.height / 2] as const;

/**
 * Springs the options out of the word, one after another.
 * @param options the option pills, in order
 * @param origin the word they burst from
 */
export function burstOut(options: readonly Element[], origin: DOMRect): void {
  if (calm()) return;
  const [x, y] = centre(origin);
  options.forEach((el, i) =>
    el.animate(
      [{ transform: fromPoint(el, x, y), opacity: 0 }, { transform: "none", opacity: 1 }],
      { duration: 620, delay: i * 50, easing: liquid(), fill: "backwards" },
    ),
  );
}

/**
 * Pulls the options back into the word and fades the halo.
 * @returns resolves when everything can be removed
 */
export async function burstIn(
  options: readonly Element[],
  origin: DOMRect,
  fades: readonly Element[],
): Promise<void> {
  if (calm()) return;
  const [x, y] = centre(origin);
  await Promise.all([
    ...options.map(
      (el, i) =>
        el.animate(
          [{ transform: "none", opacity: 1 }, { transform: fromPoint(el, x, y), opacity: 0 }],
          { duration: 360, delay: i * 30, easing: SUCK, fill: "forwards" },
        ).finished,
    ),
    ...fades.map(
      (el) =>
        el.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 320,
          fill: "forwards",
        }).finished,
    ),
  ]);
}

/**
 * Springs an element from its old width to its current one.
 * @param el the element whose text just changed
 * @param from its width before the change, in px
 */
export function springWidth(el: HTMLElement, from: number): void {
  const to = el.offsetWidth;
  if (calm() || from === to) return;
  el.animate(
    [
      { width: `${from}px`, color: "transparent" },
      { width: `${to}px`, color: "transparent", offset: 0.25 },
      { width: `${to}px` },
    ],
    { duration: 640, easing: liquid() },
  );
}
