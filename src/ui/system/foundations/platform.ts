/**
 * Platform features the system adapts to. Each is detected, never inferred
 * from the user agent. CSS modules gate the same features with `@supports`.
 */
export type Feature =
  | "popover"
  | "modalDialog"
  | "anchorPositioning"
  | "entryTransitions"
  | "linearEasing"
  | "scrollTimeline"
  | "backdropFilter";

const css = (condition: string) =>
  typeof CSS !== "undefined" && CSS.supports(condition);

const DETECT: Record<Feature, () => boolean> = {
  popover: () => "showPopover" in HTMLElement.prototype,
  modalDialog: () =>
    typeof HTMLDialogElement !== "undefined" &&
    "showModal" in HTMLDialogElement.prototype,
  anchorPositioning: () => css("anchor-name: --a"),
  // `@starting-style` has no direct test; it shipped with allow-discrete.
  entryTransitions: () => css("transition-behavior: allow-discrete"),
  linearEasing: () => css("transition-timing-function: linear(0, 1)"),
  scrollTimeline: () => css("animation-timeline: view()"),
  backdropFilter: () =>
    css("backdrop-filter: blur(1px)") || css("-webkit-backdrop-filter: blur(1px)"),
};

const known = new Map<Feature, boolean>();

/**
 * Whether the browser supports a feature. Detected once, then cached.
 * Always false on the server, so server output takes the fallback path.
 * @param feature the feature to check
 * @returns true when the native path can be used
 */
export function supports(feature: Feature): boolean {
  if (typeof window === "undefined") return false;
  let found = known.get(feature);
  if (found === undefined) {
    found = DETECT[feature]();
    known.set(feature, found);
  }
  return found;
}
