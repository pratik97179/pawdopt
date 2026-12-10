import { isCalm } from "@/ui/system/foundations/motion/calm";
import { BOUNCY, ELASTIC, IN_BACK, OUT } from "./curves";
import { stackOnto, wipeTo } from "./stack";

type Dot = Readonly<{ x: number; y: number; r: number }>;

type Parts = Readonly<{
  root: HTMLElement;
  sheet: HTMLElement;
  word: HTMLElement;
  tagline: HTMLElement;
  pile: HTMLElement;
  shade: HTMLElement;
}>;

const visible = (r: DOMRect) =>
  r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Transform that moves and scales box `from` onto box `to`. */
function onto(from: DOMRect, to: DOMRect): string {
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  return `translate(${dx}px, ${dy}px) scale(${to.height / from.height})`;
}

/**
 * Finds the painted circle of a full-stop glyph, using the font's own metrics.
 * @param dot the element holding the "."
 * @returns its centre and radius in viewport px
 */
function inkOf(dot: HTMLElement): Dot {
  const box = dot.getBoundingClientRect();
  const style = getComputedStyle(dot);
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return { x: box.left + box.width / 2, y: box.bottom - box.height * 0.3, r: 3 };
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const m = ctx.measureText(".");
  const baseline = box.top + m.fontBoundingBoxAscent;
  return {
    x: box.left + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2,
    y: baseline - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
    r: (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 2,
  };
}

const circle = (r: number, at: Dot) => `circle(${r}px at ${at.x}px ${at.y}px)`;

/**
 * Lets the full stop swallow the sheet with a jelly wobble. The sheet's last
 * circle is the dot's own size and place, so the dot takes over from it at
 * rest and only then gulps (bulges and wobbles back), with no jump in shape.
 */
function settle(navDot: HTMLElement, at: Dot): void {
  const b = navDot.getBoundingClientRect();
  navDot.style.transformOrigin = `${at.x - b.left}px ${at.y - b.top}px`;
  navDot.animate(
    [
      { transform: "none", easing: OUT },
      { transform: "scale(1.7, 1.35)", offset: 0.18, easing: ELASTIC },
      { transform: "none" },
    ],
    { duration: 900 },
  );
}

/** Hides the page's deck until the wipe reveals it. */
function coverDeck(): () => void {
  const cover = document.createElement("style");
  cover.textContent = "[data-deck]{visibility:hidden}";
  document.head.append(cover);
  return () => cover.remove();
}

/**
 * Hands the screen from the splash to the page: the prints fly into a stack on
 * the deck's spot while the subtitle collapses, the wordmark springs onto the
 * nav title and the sheet winds up, then rushes into its full stop. Last, a
 * diagonal wipe swaps the stack for the real deck, or for its empty print.
 */
export async function handoff({ root, sheet, word, tagline, pile, shade }: Parts): Promise<void> {
  const brand = document.querySelector<HTMLElement>("[data-brand]");
  const navDot = brand?.querySelector<HTMLElement>("[data-dot]");
  const box = brand?.getBoundingClientRect();

  if (isCalm() || !brand || !navDot || !box || !visible(box)) {
    await root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" }).finished;
    return;
  }

  const dot = inkOf(navDot);
  const letters = new DOMRect(box.left, box.top, navDot.getBoundingClientRect().left - box.left, box.height);
  const far = Math.hypot(Math.max(dot.x, innerWidth - dot.x), Math.max(dot.y, innerHeight - dot.y));
  const onDeck =
    Array.from(document.querySelectorAll<HTMLElement>("[data-deck]"))
      .map((el) => ({ el, box: el.getBoundingClientRect() }))
      .find(({ box: b }) => visible(b)) ?? null;
  const layer = pile.firstElementChild as HTMLElement;
  const prints = Array.from(layer.children) as HTMLElement[];
  const uncover = onDeck ? coverDeck() : () => {};

  try {
    tagline.animate([{}, { transform: "scale(0)", opacity: 0 }], {
      duration: 320,
      easing: IN_BACK,
      fill: "forwards",
    });
    const stacked = onDeck
      ? stackOnto(prints, onDeck.box)
      : pile.animate([{}, { opacity: 0, transform: "scale(.6)" }], { duration: 400, easing: IN_BACK, fill: "forwards" })
          .finished;
    await sleep(120);
    const ink = getComputedStyle(brand).color;
    const flight = word.animate(
      [{}, { transform: onto(word.getBoundingClientRect(), letters), color: ink, textShadow: "0 0 0 transparent" }],
      { duration: 900, easing: BOUNCY, fill: "forwards" },
    ).finished;
    word.querySelectorAll("span").forEach((letter, i) =>
      letter.animate([{}, { rotate: "0deg" }], { duration: 500, delay: i * 20, easing: BOUNCY, fill: "forwards" }),
    );
    await sleep(260);
    const close = sheet.animate([{ clipPath: circle(far, dot) }, { clipPath: circle(dot.r, dot) }], {
      duration: 700,
      easing: IN_BACK,
      fill: "forwards",
    }).finished;
    await close;
    sheet.style.visibility = "hidden";
    settle(navDot, dot);
    await Promise.all([flight, stacked]);
    if (onDeck) await wipeTo(pile, layer, shade, onDeck.el, uncover);
  } finally {
    uncover();
  }
}
