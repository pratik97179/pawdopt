import { useRef, type MouseEvent, type PointerEvent } from "react";

const SLIDE_PX = 8;

/**
 * Lets a thumb slide along a row of tabs, marked `data-tab`: the one under it is raised with
 * `data-over`, and letting go opens it. A plain tap stays the browser's own click.
 * @returns handlers for the element holding the tabs
 */
export function useTabSlide() {
  const slide = useRef<{ from: number; on: boolean; over: HTMLElement | null } | null>(null);
  const slid = useRef(false);

  const raise = (tab: HTMLElement | null) => {
    if (!slide.current) return;
    slide.current.over?.removeAttribute("data-over");
    tab?.setAttribute("data-over", "");
    slide.current.over = tab;
  };

  const tabAt = (row: HTMLElement, x: number) =>
    [...row.querySelectorAll<HTMLElement>("[data-tab]")].find((tab) => {
      const { left, right } = tab.getBoundingClientRect();
      return x >= left && x <= right;
    });

  const stop = () => {
    raise(null);
    slide.current = null;
  };

  return {
    onPointerDown: ({ clientX, isPrimary }: PointerEvent<HTMLElement>) => {
      if (!isPrimary) return;
      slid.current = false;
      slide.current = { from: clientX, on: false, over: null };
    },
    onPointerMove: ({ clientX, currentTarget, pointerId }: PointerEvent<HTMLElement>) => {
      const now = slide.current;
      if (!now) return;
      if (!now.on && Math.abs(clientX - now.from) < SLIDE_PX) return;
      if (!now.on) currentTarget.setPointerCapture(pointerId);
      now.on = true;
      const tab = tabAt(currentTarget, clientX);
      if (tab && tab !== now.over) raise(tab);
    },
    onPointerUp: () => {
      const tab = slide.current?.on ? slide.current.over : null;
      slid.current = Boolean(slide.current?.on);
      stop();
      tab?.click();
    },
    onPointerCancel: stop,
    // The browser may add its own click after a slide; the slide has already opened a tab.
    onClickCapture: (event: MouseEvent<HTMLElement>) => {
      if (!slid.current || !event.nativeEvent.isTrusted) return;
      slid.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
