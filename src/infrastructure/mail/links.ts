/**
 * Pulls every distinct http(s) link out of an HTML body.
 * @param html email markup
 * @returns hrefs in order of first appearance, with entities decoded
 */
export function extractLinks(html: string): string[] {
  const hrefs = [...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((match) =>
    match[1].replaceAll("&amp;", "&"),
  );
  return [...new Set(hrefs)];
}
