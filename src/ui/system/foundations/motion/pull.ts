const PULL = "page-pull";

/**
 * Has the next page change pull the new page up from below, as a sheet out of a file, instead of
 * fading. `styles/transitions.css` holds the motion; it only applies on phones.
 */
export function pullNextPage() {
  const root = document.documentElement;
  root.dataset.pull = "";

  const settle = ({ animationName, pseudoElement }: AnimationEvent) => {
    if (animationName !== PULL) return;
    root.removeEventListener("animationend", settle);
    // Cleared while the pulled page still shows, it would play its ordinary fade on top.
    const clear = () => {
      const shown = document
        .getAnimations()
        .some(({ effect }) => (effect as KeyframeEffect).pseudoElement === pseudoElement);
      if (shown) requestAnimationFrame(clear);
      else delete root.dataset.pull;
    };
    clear();
  };
  root.addEventListener("animationend", settle);
}
