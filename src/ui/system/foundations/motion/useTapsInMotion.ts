import { useEffect, type RefObject } from "react";

const MOVING = ":active-view-transition";

/**
 * Keeps a bar's links and buttons working while pages change. The browser
 * draws a bar with its own `view-transition-name` as a picture until the
 * motion ends, and a tap on that picture lands on the page behind it.
 * @param bar the element that has the name
 */
export function useTapsInMotion(bar: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!CSS.supports(`selector(${MOVING})`)) return;

    const passOn = (event: MouseEvent) => {
      if (!event.isTrusted || !document.documentElement.matches(MOVING)) return;
      if (bar.current?.contains(event.target as Node)) return;
      const { clientX: x, clientY: y } = event;
      const meant = Array.from(
        bar.current?.querySelectorAll<HTMLElement>("a, button") ?? [],
      ).find((control) => {
        const box = control.getBoundingClientRect();
        return (
          !control.closest("[inert]") &&
          x >= box.left && x < box.right && y >= box.top && y < box.bottom
        );
      });
      if (!meant) return;
      event.preventDefault();
      event.stopPropagation();
      meant.click();
    };

    addEventListener("click", passOn, true);
    return () => removeEventListener("click", passOn, true);
  }, [bar]);
}
