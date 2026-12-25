// Relative paths need two or more "../" so that same-layer folders such as
// domain/application are not mistaken for the application layer.
const layer = (names) => `^(@/|(\\.\\./){2,})(${names})(/|$)`;

/**
 * Builds the import restriction for one layer.
 * @param folder layer folder under src
 * @param patterns forbidden import regexes
 * @returns a flat config entry
 */
const restrict = (folder, ...patterns) => ({
  files: [`src/${folder}/**/*.{ts,tsx}`],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: patterns.map((regex) => ({
          regex,
          message: `Layer boundary: src/${folder} may not import this (PRD §6.3).`,
        })),
      },
    ],
  },
});

export const layerBoundaries = [
  restrict(
    "domain",
    layer("application|infrastructure|composition|ui|app"),
    "^(next|next-auth|react|react-dom)(/|$)",
  ),
  restrict(
    "application",
    layer("infrastructure|composition|ui|app"),
    "^(next|next-auth)(/|$)",
  ),
  restrict("infrastructure", layer("composition|ui|app")),
  restrict("ui", layer("infrastructure")),
  restrict("app", layer("infrastructure")),
];
