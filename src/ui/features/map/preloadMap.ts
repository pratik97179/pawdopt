const SETTLE_MS = 1500;

/**
 * Loads the map library once the page has settled, so the first map opens
 * without waiting for it. Left out when the visitor saves data.
 * @returns cancels a load that has not begun
 */
export function preloadMap(): () => void {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  if (connection?.saveData) return () => {};

  let timer: ReturnType<typeof setTimeout>;
  const begin = () => {
    timer = setTimeout(() => void import("mapbox-gl"), SETTLE_MS);
  };
  if (document.readyState === "complete") begin();
  else addEventListener("load", begin, { once: true });
  return () => {
    removeEventListener("load", begin);
    clearTimeout(timer);
  };
}
