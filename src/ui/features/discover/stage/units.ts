/**
 * A length on the large Discover page, which is drawn in units that grow and shrink with the window.
 * @param n how many units
 * @returns the CSS length
 */
export const units = (n: number) => `calc(${n} * var(--u))`;
