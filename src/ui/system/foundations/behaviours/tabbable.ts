const FOCUSABLE = [
  "a[href]",
  "button",
  "input",
  "select",
  "textarea",
  "summary",
  "[tabindex]",
  '[contenteditable="true"]',
].join(",");

const shown = (el: HTMLElement) =>
  el.checkVisibility?.({ visibilityProperty: true, checkVisibilityCSS: true } as CheckVisibilityOptions) ??
  el.getClientRects().length > 0;

/**
 * Elements Tab reaches inside a root, in document order: focusable, enabled,
 * not taken out of the order with a negative tabindex, and visible.
 * @param root where to look
 * @returns the elements
 */
export function tabbables(root: ParentNode = document): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) =>
      el.tabIndex >= 0 &&
      !el.matches(":disabled") &&
      !el.closest("[inert]") &&
      shown(el),
  );
}

/**
 * The element Tab moves to after another one, as if focus were on it.
 * @param from the element to start from
 * @returns the next tabbable element, or null at the end of the page
 */
export function tabbableAfter(from: Element): HTMLElement | null {
  return (
    tabbables().find(
      (el) =>
        !from.contains(el) &&
        Boolean(from.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING),
    ) ?? null
  );
}
