// The stylesheet entry of the component bundle: Tailwind with the shared theme over the design system's own
// tokens.css, which the frame loads first, so the bundle defines only the variables that file lacks.
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** The custom properties a CSS text defines, by block selector: `{ selector: Map(name → value) }`. */
function blocks(css) {
  const found = new Map();
  for (const match of css.matchAll(/(^|\n)([^\s@/}][^{]*)\{([^}]*)\}/g)) {
    const selector = match[2].trim();
    const values = found.get(selector) ?? new Map();
    for (const line of match[3].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g))
      values.set(line[1], line[2].trim());
    found.set(selector, values);
  }
  return found;
}

const references = (text) => [...text.matchAll(/var\((--am-[\w-]+)/g)].map((match) => match[1]);

/**
 * The variables `theme` reads that the design system's tokens.css does not define, with every variable their values
 * read in turn, from the web tokens' comfortable (`:root`) and compact blocks.
 */
function missingVariables(theme, webTokens, designTokens) {
  const web = blocks(webTokens);
  const root = web.get(":root");
  const compact = web.get('[data-density="compact"]') ?? new Map();
  const defined = new Set(
    [...blocks(designTokens).values()].flatMap((values) => [...values.keys()]),
  );
  const wanted = new Set();
  const visit = (name) => {
    if (defined.has(name) || wanted.has(name)) return;
    if (!root.has(name)) throw new Error(`${name} is read by theme.css but defined nowhere`);
    wanted.add(name);
    for (const next of [...references(root.get(name)), ...references(compact.get(name) ?? "")])
      visit(next);
  };
  for (const name of references(theme)) visit(name);
  const sorted = [...wanted].sort();
  const lines = (values) =>
    sorted.filter((name) => values.has(name)).map((name) => `  ${name}: ${values.get(name)};`);
  return [
    ":root {",
    ...lines(root),
    "}",
    "",
    '[data-density="compact"] {',
    ...lines(compact),
    "}",
  ].join("\n");
}

/** The theme's dark variant, which also answers to the design system's dark theme ids. */
const darkVariant =
  '@custom-variant dark (&:where(.dark, .dark *, [data-mode="dark"], [data-mode="dark"] *, [data-theme="dark"], ' +
  '[data-theme="dark"] *, [data-theme$="-dark"], [data-theme$="-dark"] *));';

/** The entry stylesheet's text; `sources` are the folders whose class names Tailwind keeps. */
export function entryCss({ web, designSystem, sources }) {
  const theme = readFileSync(join(web, "tokens", "theme.css"), "utf8");
  const tokensImport = '@import "./tokens.css";';
  const variant = /^@custom-variant dark .*;$/m;
  if (!theme.includes(tokensImport) || !variant.test(theme)) {
    throw new Error(
      "web/tokens/theme.css changed shape: no tokens.css import or dark variant to replace",
    );
  }
  const own = theme.replace(tokensImport, "").replace(variant, darkVariant);
  return [
    '@import "tailwindcss";',
    '@import "tw-animate-css";',
    "",
    "/* the variables the shared theme reads that the design system's tokens.css does not define */",
    missingVariables(
      theme,
      readFileSync(join(web, "tokens", "tokens.css"), "utf8"),
      readFileSync(join(designSystem, "tokens.css"), "utf8"),
    ),
    "",
    own.trim(),
    "",
    ...sources.map((source) => `@source "${source}";`),
    "",
    "@layer base {",
    "  * {",
    "    @apply border-border;",
    "  }",
    "  body {",
    "    @apply bg-background text-foreground font-sans text-body;",
    "  }",
    "}",
    "",
  ].join("\n");
}
