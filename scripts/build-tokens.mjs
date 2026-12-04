// Generates src/styles/tokens.css from the design system's tokens.json.
// tokens.json is the single source of truth; never edit tokens.css by hand.
// Runs automatically before `npm run dev` and `npm run build`.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(root, 'design/system/project/tokens.json');
const out = resolve(root, 'src/styles/tokens.css');
const tokens = JSON.parse(readFileSync(src, 'utf8'));

// next/font exposes each Google font as a CSS variable; put it first in the stack.
const NEXT_FONT_VAR = { display: '--font-fredoka', body: '--font-nunito' };

const alias = (v) => {
  const m = typeof v === 'string' && v.match(/^\{(.+)\}$/);
  return m ? `var(--${m[1]})` : v;
};
// Colours may be per theme; the first theme is the default.
const colourValue = (v, theme) => (typeof v === 'object' ? v[theme] ?? Object.values(v)[0] : v);

const lines = [`/* Pawdopt — generated from design/system/project/tokens.json. Do not edit. */`, ':root {'];

const firstTheme = tokens.color.themes?.[0]?.id ?? 'light';
for (const t of tokens.color.tokens) lines.push(`  --${t.name}: ${alias(colourValue(t.value, firstTheme))};`);

for (const [family, def] of Object.entries(tokens)) {
  if (['name', 'version', 'color', 'type', 'meta'].includes(family)) continue;
  if (!def || !Array.isArray(def.tokens)) continue;
  for (const t of def.tokens) lines.push(`  --${t.name}: ${t.value};`);
}

for (const [key, stack] of Object.entries(tokens.type.families)) {
  const nf = NEXT_FONT_VAR[key];
  lines.push(`  --font-${key}: ${nf ? `var(${nf}), ` : ''}${stack};`);
}
lines.push('}', '');

for (const group of tokens.type.groups) {
  for (const s of group.styles) {
    const decl = [
      `font-family: var(--font-${group.family})`,
      `font-size: ${s.fontSize}`,
      `line-height: ${s.lineHeight}`,
      `font-weight: ${s.fontWeight}`,
    ];
    if (s.letterSpacing) decl.push(`letter-spacing: ${s.letterSpacing}`);
    if (s.fontStyle) decl.push(`font-style: ${s.fontStyle}`);
    lines.push(`.${s.name} { ${decl.join('; ')}; }`);
  }
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, lines.join('\n') + '\n');
console.log(`tokens.css written (${lines.length} lines)`);
