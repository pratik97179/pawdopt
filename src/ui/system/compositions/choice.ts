import type { IconName } from "../primitives/Icon/names";

/** One option of any choice composition. */
export type Choice<V extends string> = Readonly<{
  value: V;
  label: string;
  hint?: string;
  icon?: IconName;
  disabled?: boolean;
}>;
