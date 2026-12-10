import type { IconName } from "../names";
import { actionPaths } from "./actions";
import { navigationPaths } from "./navigation";
import { petPaths } from "./pets";
import { statusPaths } from "./status";

export const iconPaths: Record<IconName, readonly string[]> = {
  ...navigationPaths,
  ...actionPaths,
  ...petPaths,
  ...statusPaths,
};
