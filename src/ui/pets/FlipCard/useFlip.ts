import { useLayoutEffect, useRef, type RefObject } from "react";
import { isCalm } from "@/ui/system/foundations/motion/calm";
import { turnCard } from "./flipMotion";
import { measure, nudgeIntoView, type Anchor } from "./flipPlace";

type Flip = Readonly<{
  card: RefObject<HTMLElement | null>;
  host: RefObject<HTMLElement | null>;
  tilt: number;
  anchor: Anchor;
  onClosed: () => void;
}>;

/**
 * Turns a card over when it mounts and keeps it on its spot while the page round it changes.
 * A click elsewhere or Escape turns it back.
 * @param card the flyer
 * @param host the card's spot on the board
 * @param tilt degrees it hangs at
 * @param anchor side that stays put as it grows
 * @param onClosed called once it lies on its spot again; must be stable
 * @returns turns the card back, or over again when it is already on its way
 */
export function useFlip({ card, host, tilt, anchor, onClosed }: Flip): () => void {
  const reverse = useRef(() => {});

  useLayoutEffect(() => {
    const flyer = card.current;
    const spot = host.current;
    if (!flyer || !spot) return;
    let running: Animation[] = [];
    let closing = false;
    let nudge: number | undefined;

    const stop = () => {
      if (running[0]) running[0].onfinish = null;
      running.forEach((animation) => animation.cancel());
    };

    const play = (at: CSSNumberish) => {
      stop();
      const { from, to } = measure(flyer, spot, anchor);
      nudge ??= nudgeIntoView(flyer, to);
      const rest = { ...to, y: to.y + nudge };
      Object.assign(flyer.style, {
        left: `${rest.x}px`,
        top: `${rest.y}px`,
        width: `${rest.w}px`,
        height: `${rest.h}px`,
      });
      running = turnCard(flyer, from, rest, tilt);
      running[0]!.onfinish = () => closing && onClosed();
      running.forEach((animation) => {
        animation.currentTime = at;
        if (closing) animation.playbackRate = -1;
        if (isCalm()) animation.finish();
      });
    };

    reverse.current = () => {
      closing = !closing;
      running.forEach((animation) => {
        animation.reverse();
        if (isCalm()) animation.finish();
      });
    };

    const follow = () => play(running[0]?.currentTime ?? 0);
    const onScroll = ({ target }: Event) => target !== document && follow();
    const onClick = ({ target }: MouseEvent) => {
      const own = target instanceof Node && (flyer.contains(target) || spot.contains(target));
      if (!own && !closing) reverse.current();
    };
    const onKey = ({ key }: KeyboardEvent) => {
      if (key === "Escape" && !closing) reverse.current();
    };

    // The front is a second copy of a picture already on screen; it must be there in the first frame.
    flyer.querySelectorAll("img").forEach((image) => (image.decoding = "sync"));
    play(0);
    flyer.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });

    const resized = new ResizeObserver(follow);
    resized.observe(spot);
    resized.observe(document.body);
    addEventListener("resize", follow);
    document.addEventListener("scroll", onScroll, true);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      stop();
      resized.disconnect();
      removeEventListener("resize", follow);
      document.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [card, host, tilt, anchor, onClosed]);

  return () => reverse.current();
}
