const TIERS = ["primitive", "semantic", "legacy"];
const PREFIX = { primitive: "ref", semantic: "", legacy: "" };
const ALIAS = /\{([\w.-]+)\}/g;

/**
 * Lists every token with its CSS custom property name.
 * Primitives are prefixed `ref-` so they read as private.
 * @param {Record<string, any>} source parsed tokens.json
 * @returns {{ tier: string, category: string, name: string, value: string }[]}
 */
export function listTokens(source) {
  return TIERS.flatMap((tier) =>
    Object.entries(source[tier] ?? {}).flatMap(([category, group]) =>
      Object.entries(group).map(([key, value]) => ({
        tier,
        category,
        name: [PREFIX[tier], category, key].filter(Boolean).join("-"),
        value: String(value),
      })),
    ),
  );
}

/**
 * Rewrites `{category.key}` aliases.
 * @param {string} value raw token value
 * @param {(name: string) => string} replace maps a token name to its text
 * @returns {string} the value with every alias replaced
 */
export function replaceAliases(value, replace) {
  return value.replace(ALIAS, (_, path) => replace(path.replaceAll(".", "-")));
}

/**
 * Builds a lookup of final values with all aliases followed.
 * Throws on a duplicate name or an alias that points nowhere.
 * @param {Record<string, any>} source parsed tokens.json
 * @returns {Map<string, string>} token name to literal CSS value
 */
export function resolveTokens(source) {
  const raw = new Map();
  for (const t of listTokens(source)) {
    if (raw.has(t.name)) throw new Error(`Duplicate token: ${t.name}`);
    raw.set(t.name, t.value);
  }
  /** @param {string} name @returns {string} */
  const resolve = (name) => {
    const value = raw.get(name);
    if (value === undefined) throw new Error(`Unknown token: ${name}`);
    return replaceAliases(value, resolve);
  };
  return new Map([...raw.keys()].map((name) => [name, resolve(name)]));
}
