// Writes src/styles/tokens.css from tokens.json, the single source of truth.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  listTokens,
  replaceAliases,
  resolveTokens,
} from "../src/ui/design-system/tokens/flatten.mjs";

const TYPE_PROPERTIES = {
  family: "font-family",
  size: "font-size",
  line: "line-height",
  weight: "font-weight",
  tracking: "letter-spacing",
  numeric: "font-variant-numeric",
};

/**
 * Renders one CSS rule.
 * @param {string} selector
 * @param {string[]} declarations
 * @returns {string}
 */
const rule = (selector, declarations) =>
  `${selector} {\n${declarations.map((d) => `  ${d};`).join("\n")}\n}\n`;

/**
 * Builds the `.type-*` classes from the type tokens.
 * @param {string[]} names type token names
 * @returns {string[]} one rule per text style
 */
function typeClasses(names) {
  const styles = new Map();
  for (const name of names) {
    const [, style, part] = name.match(/^(type-.+)-([a-z]+)$/);
    const declaration = `${TYPE_PROPERTIES[part]}: var(--${name})`;
    styles.set(style, [...(styles.get(style) ?? []), declaration]);
  }
  return [...styles].map(([style, decls]) => rule(`.${style}`, decls));
}

/**
 * Turns the token source into a stylesheet.
 * @param {Record<string, any>} source parsed tokens.json
 * @returns {string} CSS text
 */
export function buildCss(source) {
  const tokens = listTokens(source);
  // Fails on an alias that points nowhere.
  resolveTokens(source);
  const root = tokens.map(
    (t) =>
      `--${t.name}: ${replaceAliases(t.value, (name) => `var(--${name})`)}`,
  );
  const compact = Object.entries(source.compact).map(
    ([name, value]) => `--${name}: ${value}`,
  );
  const compactRule = rule(":root", compact).replace(/^(?=.)/gm, "  ");
  return [
    "/* Generated from src/ui/design-system/tokens/tokens.json. Do not edit. */\n",
    rule(":root", root),
    `@media (width < ${source.semantic.bp.compact}) {\n${compactRule}}\n`,
    ...typeClasses(
      tokens.filter((t) => t.category === "type").map((t) => t.name),
    ),
  ].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const source = resolve(root, "src/ui/design-system/tokens/tokens.json");
  const target = resolve(root, "src/styles/tokens.css");
  writeFileSync(target, buildCss(JSON.parse(readFileSync(source, "utf8"))));
  console.log("src/styles/tokens.css written");
}
