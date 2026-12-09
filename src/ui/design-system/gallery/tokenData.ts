import { listTokens, resolveTokens } from "../tokens/flatten.mjs";
import source from "../tokens/tokens.json";

const values = resolveTokens(source);
const all = listTokens(source).map((token) => ({
  ...token,
  value: values.get(token.name)!,
}));

export const compactOverrides: Record<string, string> = source.compact;
export const pageColor = values.get("color-bg-page")!;

/**
 * Semantic and component tokens of one category, with final values.
 * @param category group name in tokens.json
 * @returns tokens in source order
 */
export const tokensIn = (category: string) =>
  all.filter((t) => t.tier !== "ref" && t.category === category);

/** Text style names such as `title-1`. */
export const typeStyles = tokensIn("type")
  .filter((t) => t.name.endsWith("-size"))
  .map((t) => t.name.slice("type-".length, -"-size".length));
