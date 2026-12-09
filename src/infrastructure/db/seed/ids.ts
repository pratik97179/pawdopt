import { createHash } from "node:crypto";

/**
 * Derives a stable UUID from a natural key, so a rerun hits the same row.
 * @param parts the natural key, most general first
 * @returns a version-5 style UUID
 */
export function seedId(...parts: (string | number)[]): string {
  const hex = createHash("sha1").update(JSON.stringify(parts)).digest("hex");
  const variant = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `5${hex.slice(13, 16)}`,
    `${variant}${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join("-");
}
