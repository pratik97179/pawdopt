import { isCalm } from "@/ui/system/foundations/motion/calm";

type Parts = Readonly<{
  root: HTMLElement;
  sheet: HTMLElement;
  title: HTMLElement;
  stickers: readonly HTMLElement[];
}>;

/** One frame of the stickers' stop motion: every pose they take is held this long. */
const TICK_MS = 84;
const POSES = 7;
const FLIGHT_MS = 680;
/** The title sets off once the stickers are on their way, and the page shows as it slows down. */
const FLIGHT_DELAY_MS = TICK_MS * 3;
const REVEAL_DELAY_MS = FLIGHT_DELAY_MS + 380;

const visible = (r: DOMRect) =>
  r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;

const middle = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/** Jerks a sticker straight out over the nearest screen edge, pose by pose, each further than the last. */
function leave(sticker: HTMLElement, place: number): Promise<unknown> {
  const box = sticker.getBoundingClientRect();
  const { x, y } = middle(box);
  const dx = x - innerWidth / 2;
  const dy = y - innerHeight / 2;
  const length = Math.hypot(dx, dy) || 1;
  const reach = (half: number, from: number) =>
    from ? ((half + box.width * 0.8 - Math.abs(from)) * length) / Math.abs(from) : Infinity;
  const far = Math.min(reach(innerWidth / 2, dx), reach(innerHeight / 2, dy));

  const turn = parseFloat(getComputedStyle(sticker).rotate) || 0;
  const poses = Array.from({ length: POSES + 1 }, (_, pose) => {
    const gone = (far * (pose / POSES) ** 1.7) / length;
    const wobble = pose === 0 ? 0 : pose % 2 ? 7 : -5;
    return {
      translate: `${dx * gone}px ${dy * gone}px`,
      rotate: `${turn + wobble}deg`,
      offset: pose / POSES,
      easing: "step-end",
    };
  });
  return sticker.animate(poses, {
    duration: TICK_MS * POSES,
    delay: TICK_MS * (place % 3),
    fill: "both",
  }).finished;
}

/** Shrinks the title onto the nav's own, which is the same drawing. */
function land(title: HTMLElement, brand: DOMRect): Promise<unknown> {
  const from = middle(title.getBoundingClientRect());
  const to = middle(brand);
  return title.animate(
    {
      translate: `${to.x - from.x}px ${to.y - from.y}px`,
      scale: brand.height / title.offsetHeight,
      rotate: "0deg",
    },
    {
      duration: FLIGHT_MS,
      delay: FLIGHT_DELAY_MS,
      easing: "cubic-bezier(.6, 0, .15, 1)",
      fill: "forwards",
    },
  ).finished;
}

/**
 * Hands the screen from the splash to the page: the stickers jerk off the screen, the title
 * shrinks into the nav, and the sheet, which is the page's own board, fades to show what is
 * pinned there.
 */
export async function handoff({ root, sheet, title, stickers }: Parts): Promise<void> {
  const brand = document.querySelector<HTMLElement>("[data-brand] svg");
  const box = brand?.getBoundingClientRect();

  if (isCalm() || !brand || !box || !visible(box)) {
    await root.animate({ opacity: 0 }, { duration: 260, fill: "forwards" }).finished;
    return;
  }

  brand.style.visibility = "hidden";
  try {
    const shown = sheet.animate(
      { opacity: 0 },
      { duration: 300, delay: REVEAL_DELAY_MS, easing: "ease-out", fill: "forwards" },
    ).finished;
    await Promise.all([...stickers.map(leave), land(title, box), shown]);
  } finally {
    brand.style.visibility = "";
  }
}
