import type { StatusIconName } from "../names";

export const statusPaths: Record<StatusIconName, readonly string[]> = {
  check: ["m5.5 12.5 4 4 9-9.5"],
  "shield-check": [
    "M12 3.5 5 6v5.5c0 4.4 3 7.7 7 9 4-1.3 7-4.6 7-9V6z",
    "m9 12 2.2 2.2L15.5 10",
  ],
  warning: ["M12 4 3.5 19h17z", "M12 10v4M12 16.8v.01"],
  info: [
    "M20.5 12a8.5 8.5 0 1 1-17 0a8.5 8.5 0 0 1 17 0z",
    "M12 11v5M12 8v.01",
  ],
};
