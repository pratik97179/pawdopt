/**
 * Limits a post-sign-in target to a path on this site.
 * @param raw the `next` query value
 * @returns the path, or "/" when it is missing or points elsewhere
 */
export function safeNextPath(raw: string | null | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
  if (raw.includes("\\") || /[\u0000-\u001f]/.test(raw)) return "/";
  return raw;
}
