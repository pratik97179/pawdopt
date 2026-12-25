// Writes src/styles/tokens.css and the typed tokens.ts from tokens.json, the single source of truth.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  listTokens,
  replaceAliases,
  resolveTokens,
} from "../src/ui/system/foundations/tokens/flatten.mjs";
import { compileSpring } from "../src/ui/system/foundations/tokens/springs.mjs";

const TOKENS_DIR = "src/ui/system/foundations/tokens";
const HEADER = `Generated from ${TOKENS_DIR}/tokens.json by npm run tokens. Do not edit.`;
const TEXT_CATEGORIES = ["text", "type"];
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

/** @param {string} text @returns {string} the text indented one level */
const indent = (text) => text.replace(/^(?=.)/gm, "  ");

/**
 * Builds one class per text role: `.text-{role}`, plus legacy `.type-{style}`.
 * @param {string[]} names text token names
 * @returns {string[]} one rule per text style
 */
function textClasses(names) {
  const styles = new Map();
  for (const name of names) {
    const [, style, part] = name.match(/^(.+)-([a-z]+)$/);
    const declaration = `${TYPE_PROPERTIES[part]}: var(--${name})`;
    styles.set(style, [...(styles.get(style) ?? []), declaration]);
  }
  return [...styles].map(([style, decls]) => rule(`.${style}`, decls));
}

/**
 * Compiles every spring token once.
 * @param {Record<string, any>} source parsed tokens.json
 * @returns {[string, { easing: string, ms: number, fallback: string }][]}
 */
const compileSprings = (source) =>
  Object.entries(source.springs).map(([name, spring]) => [
    name,
    { ...compileSpring(spring), fallback: spring.fallback },
  ]);

/**
 * Turns the token source into a stylesheet.
 * @param {Record<string, any>} source parsed tokens.json
 * @returns {string} CSS text
 */
export function buildCss(source) {
  const tokens = listTokens(source);
  resolveTokens(source);
  const springs = compileSprings(source);
  const root = [
    ...tokens.map(
      (t) =>
        `--${t.name}: ${replaceAliases(t.value, (name) => `var(--${name})`)}`,
    ),
    ...springs.flatMap(([name, s]) => [
      `--motion-spring-${name}: ${s.easing}`,
      `--motion-spring-${name}-duration: ${s.ms}ms`,
    ]),
  ];
  const fallback = springs.map(
    ([name, s]) => `--motion-spring-${name}: ${s.fallback}`,
  );
  const compact = Object.entries(source.compact).map(
    ([name, value]) => `--${name}: ${value}`,
  );
  return [
    `/* ${HEADER} */\n`,
    rule(":root", root),
    `@supports not (transition-timing-function: linear(0, 1)) {\n${indent(rule(":root", fallback))}}\n`,
    `@media (width < ${source.semantic.bp.compact}) {\n${indent(rule(":root", compact))}}\n`,
    ...textClasses(
      tokens
        .filter((t) => TEXT_CATEGORIES.includes(t.category))
        .map((t) => t.name),
    ),
  ].join("\n");
}

/** @param {Record<string, string>} group @returns {string[]} non-numeric keys */
const namedKeys = (group) => Object.keys(group).filter((k) => isNaN(Number(k)));

/** @param {string} value e.g. "120ms" @returns {number} */
const ms = (value) => parseFloat(value);

/**
 * Picks `{prefix}-*` motion tokens into an object keyed by the rest of the name.
 * @param {Record<string, string>} motion
 * @param {string} prefix
 * @param {(value: string) => unknown} map
 * @returns {Record<string, unknown>}
 */
const motionGroup = (motion, prefix, map) =>
  Object.fromEntries(
    Object.entries(motion)
      .filter(([key]) => key.startsWith(`${prefix}-`))
      .map(([key, value]) => [key.slice(prefix.length + 1), map(value)]),
  );

/**
 * Turns the token source into a typed module of constants and literal unions.
 * @param {Record<string, any>} source parsed tokens.json
 * @returns {string} TypeScript text
 */
export function buildTs(source) {
  const { semantic } = source;
  resolveTokens(source);
  const springs = Object.fromEntries(
    compileSprings(source).map(([name, s]) => [
      name,
      { easing: s.easing, fallback: s.fallback, duration: s.ms },
    ]),
  );
  const textRoles = Object.keys(semantic.text)
    .filter((k) => k.endsWith("-size"))
    .map((k) => k.slice(0, -"-size".length));
  const constants = {
    space: namedKeys(semantic.space),
    spaceSteps: Object.keys(semantic.space).filter((k) => !isNaN(Number(k))).map(Number),
    textRoles,
    tones: Object.keys(semantic.color),
    rounds: Object.keys(semantic.round),
    shadows: Object.keys(semantic.shadow),
    mats: Object.keys(semantic.mat),
    sizes: Object.keys(semantic.size),
    containers: source.containers,
    depth: Object.fromEntries(Object.entries(semantic.depth).map(([k, v]) => [k, Number(v)])),
    breakpoints: semantic.bp,
    durations: motionGroup(semantic.motion, "duration", ms),
    distances: motionGroup(semantic.motion, "distance", String),
    scales: motionGroup(semantic.motion, "scale", Number),
    turns: motionGroup(semantic.motion, "turn", String),
    blurs: motionGroup(semantic.motion, "blur", String),
    stagger: motionGroup(semantic.motion, "stagger", ms),
    springs,
  };
  const unions = {
    Space: "(typeof space)[number]",
    SpaceStep: "(typeof spaceSteps)[number]",
    TextRole: "(typeof textRoles)[number]",
    Tone: "(typeof tones)[number]",
    Round: "(typeof rounds)[number]",
    Shadow: "(typeof shadows)[number]",
    Mat: "(typeof mats)[number]",
    Size: "(typeof sizes)[number]",
    Container: "(typeof containers)[number]",
    Depth: "keyof typeof depth",
    Breakpoint: "keyof typeof breakpoints",
    Duration: "keyof typeof durations",
    Distance: "keyof typeof distances",
    Scale: "keyof typeof scales",
    Spring: "keyof typeof springs",
  };
  return [
    `// ${HEADER}\n`,
    ...Object.entries(constants).map(
      ([name, value]) =>
        `export const ${name} = ${JSON.stringify(value, null, 2)} as const;\n`,
    ),
    ...Object.entries(unions).map(
      ([name, type]) => `export type ${name} = ${type};`,
    ),
    "",
  ].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const source = JSON.parse(
    readFileSync(resolve(root, TOKENS_DIR, "tokens.json"), "utf8"),
  );
  writeFileSync(resolve(root, "src/styles/tokens.css"), buildCss(source));
  writeFileSync(resolve(root, TOKENS_DIR, "tokens.ts"), buildTs(source));
  console.log(`src/styles/tokens.css and ${TOKENS_DIR}/tokens.ts written`);
}
