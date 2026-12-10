const FONT_VARS = ["--font-bricolage", "--font-fredoka", "--font-instrument-serif"];
const FONT_WEIGHTS = ["400", "500", "600", "700"];

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Resolves once the window load event has fired. */
function pageLoaded(): Promise<void> {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise((done) => window.addEventListener("load", () => done(), { once: true }));
}

/** Asks for every weight of the app's fonts, so no text reflows after the reveal. */
function loadFonts(): Promise<unknown> {
  const root = getComputedStyle(document.documentElement);
  const loads = FONT_VARS.flatMap((name) => {
    const family = root.getPropertyValue(name).split(",")[0]?.trim();
    if (!family) return [];
    const style = name === "--font-instrument-serif" ? "italic " : "";
    return FONT_WEIGHTS.map((weight) =>
      document.fonts.load(`${style}${weight} 1em ${family}`).catch(() => []),
    );
  });
  return Promise.all([...loads, document.fonts.ready]);
}

const inView = (el: Element) => {
  const box = el.getBoundingClientRect();
  return box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
};

/** Decodes the images on the first screen, so they paint whole on the first frame. */
function decodeImages(skip: Element): Promise<unknown> {
  const images = Array.from(document.images).filter(
    (img) => !skip.contains(img) && inView(img),
  );
  return Promise.all(images.map((img) => img.decode().catch(() => undefined)));
}

/**
 * Waits until the page under the splash can paint without jumps:
 * fonts loaded, first-screen images decoded, and at least `minMs` gone by.
 * @param splash the splash element, whose own images are skipped
 * @param minMs shortest time the splash stays up
 * @param maxMs longest wait before revealing anyway
 * @returns resolves when the splash may leave
 */
export async function warmup(splash: Element, minMs: number, maxMs: number): Promise<void> {
  const ready = (async () => {
    await Promise.all([pageLoaded(), loadFonts()]);
    await decodeImages(splash);
    await new Promise(requestAnimationFrame);
  })();
  await Promise.all([Promise.race([ready, wait(maxMs)]), wait(minMs)]);
}
