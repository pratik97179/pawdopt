import type { Space, SpaceStep } from "./tokens";

/** Any spacing a layout prop accepts: a semantic alias or a primitive step. */
export type Spacing = Space | SpaceStep;

/**
 * CSS reference to a spacing token.
 * @param spacing alias such as "group", or a step such as 4
 * @returns `var(--space-…)`
 */
export const spaceVar = (spacing: Spacing) => `var(--space-${spacing})`;
