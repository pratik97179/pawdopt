import { useRef, type KeyboardEvent } from "react";

/**
 * Arrow-key navigation for a radio-like group with roving tabindex.
 * @param count Number of options.
 * @param selected Index of the selected option.
 * @param isDisabled Options for which this returns true are skipped.
 * @param select Called with the index the arrow keys move to.
 * @returns Refs to attach to each option and a keydown handler for the group.
 */
export function useRovingGroup(
  count: number,
  selected: number,
  select: (index: number) => void,
  isDisabled: (index: number) => boolean = () => false,
) {
  const refs = useRef<(HTMLElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent) {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (step === 0) return;
    event.preventDefault();
    let next = selected;
    for (let n = 0; n < count; n++) {
      next = (next + step + count) % count;
      if (!isDisabled(next)) break;
    }
    select(next);
    refs.current[next]?.focus();
  }

  return {
    refs,
    onKeyDown,
    tabIndexFor: (i: number) => (i === selected ? 0 : -1),
  };
}
