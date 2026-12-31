const PULL = "page-pull";

/** The page the last tap opens; until it has arrived, every page on the way is pulled up too. */
let goal: string | null = null;

/** Ends the pulling once the page it was for has come up and stands still. */
function settle({ animationName, pseudoElement }: AnimationEvent) {
  if (animationName !== PULL) return;
  // Cleared while the pulled page still shows, it would play its ordinary fade on top.
  const clear = () => {
    if (location.pathname !== goal) return;
    const shown = document
      .getAnimations()
      .some(({ effect }) => (effect as KeyframeEffect).pseudoElement === pseudoElement);
    if (shown) {
      requestAnimationFrame(clear);
      return;
    }
    goal = null;
    document.documentElement.removeEventListener("animationend", settle);
    delete document.documentElement.dataset.pull;
  };
  clear();
}

/**
 * Has the next page change pull the new page up from below, as a sheet out of a file, instead of
 * fading. `styles/transitions.css` holds the motion; it only applies on phones.
 * @param path the page being opened
 */
export function pullNextPage(path: string) {
  goal = path;
  document.documentElement.dataset.pull = "";
  document.documentElement.addEventListener("animationend", settle);
}
