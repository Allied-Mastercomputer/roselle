// The stylesheet entry of the component bundle: Tailwind with the shared theme over the design system's own
// tokens.css, which the frame loads first, so the bundle defines only the variables that file lacks.
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** The custom properties a CSS text defines, by selector, each of a list apart: `{ selector: Map(name → value) }`. */
function blocks(css) {
  const found = new Map();
  for (const match of css.matchAll(/(^|\n)([^\s@/}][^{]*)\{([^}]*)\}/g)) {
    const lines = [...match[3].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)];
    for (const selector of match[2].split(/,\s*\n/).map((part) => part.trim())) {
      const values = found.get(selector) ?? new Map();
      for (const line of lines) values.set(line[1], line[2].trim());
      found.set(selector, values);
    }
  }
  return found;
}

const references = (text) => [...text.matchAll(/var\((--am-[\w-]+)/g)].map((match) => match[1]);

/**
 * The variables `theme` reads that the design system's tokens.css does not define, with every variable their values
 * read in turn, from the web tokens' comfortable (`:root`), compact and layer blocks.
 */
function missingVariables(theme, webTokens, designTokens) {
  const web = blocks(webTokens);
  const root = web.get(":root");
  const compact = web.get('[data-density="compact"]') ?? new Map();
  const layers = [...web].filter(([selector]) => /^\[data-layer="[a-z]+"\]$/.test(selector));
  const defined = new Set(
    [...blocks(designTokens).values()].flatMap((values) => [...values.keys()]),
  );
  const wanted = new Set();
  const visit = (name) => {
    if (defined.has(name) || wanted.has(name)) return;
    if (!root.has(name)) throw new Error(`${name} is read by theme.css but defined nowhere`);
    wanted.add(name);
    const values = [root, compact, ...layers.map(([, own]) => own)].map((one) => one.get(name) ?? "");
    for (const next of values.flatMap(references)) visit(next);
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
    ...layers
      .filter(([, own]) => lines(own).length > 0)
      .flatMap(([selector, own]) => ["", `${selector} {`, ...lines(own), "}"]),
  ].join("\n");
}

/** The theme's dark variant, which also answers to the design system's dark theme ids. */
const darkVariant =
  '@custom-variant dark (&:where(.dark, .dark *, [data-mode="dark"], [data-mode="dark"] *, [data-theme="dark"], ' +
  '[data-theme="dark"] *, [data-theme$="-dark"], [data-theme$="-dark"] *));';

/** The entry stylesheet's text; `sources` are the folders whose class names Tailwind keeps. */
export function entryCss({ design, designSystem, sources }) {
  const theme = readFileSync(join(design, "tokens", "theme.css"), "utf8");
  const tokensImport = '@import "./tokens.css";';
  const variant = /^@custom-variant dark .*;$/m;
  if (!theme.includes(tokensImport) || !variant.test(theme)) {
    throw new Error(
      "design/tokens/theme.css changed shape: no tokens.css import or dark variant to replace",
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
      readFileSync(join(design, "tokens", "tokens.css"), "utf8"),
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

/**
 * The stylesheet with its cascade layers taken off, their rules kept in place and in order. A page that embeds the
 * components may load its own reset outside any layer (a design canvas does), and an unlayered rule beats every
 * layered one whatever its specificity, so layered component styles would lose to it.
 */
export function unlayered(css) {
  let out = "";
  const closes = [];
  let depth = 0;
  for (let i = 0; i < css.length; ) {
    if (css.startsWith("/*", i)) {
      const end = css.indexOf("*/", i + 2);
      const stop = end < 0 ? css.length : end + 2;
      out += css.slice(i, stop);
      i = stop;
      continue;
    }
    const quote = css[i];
    if (quote === '"' || quote === "'") {
      let j = i + 1;
      while (j < css.length && css[j] !== quote) j += css[j] === "\\" ? 2 : 1;
      out += css.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    const layer = /^@layer\s*[\w.,\s-]*([{;])/.exec(css.slice(i, i + 200));
    if (layer) {
      i += layer[0].length;
      if (layer[1] === "{") {
        closes.push(depth);
        depth += 1;
      }
      continue;
    }
    if (css[i] === "{") depth += 1;
    if (css[i] === "}") {
      depth -= 1;
      if (closes.length > 0 && closes.at(-1) === depth) {
        closes.pop();
        i += 1;
        continue;
      }
    }
    out += css[i];
    i += 1;
  }
  return out;
}
