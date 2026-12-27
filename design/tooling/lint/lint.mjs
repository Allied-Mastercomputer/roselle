#!/usr/bin/env node
// The web lint: components speak in tokens. It refuses a raw colour, a pixel spacing or size, a Tailwind scale step
// and a primitive token in the source of a component; a utility over the semantic and component tokens is the way to
// say it (`gap-row-gap`, `p-inset`, `size-icon`, `w-menu-width`, `text-body`, `rounded-control`).
//
//   allied-lint <folder>...      prints every finding as file:line rule text, exits 1 when there is one

import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PALETTE =
  "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone";
const PAINT = "bg|text|border|ring|fill|stroke|from|via|to|outline|divide|shadow|accent|caret|decoration";
const BOX =
  "p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y|w|h|size|min-w|min-h|max-w|max-h|top|right|bottom|left|inset|inset-x|inset-y|basis";

/** A step of Tailwind's scale: a number other than 0, a fraction, `px`, a named size or an arbitrary value. */
const STEP = String.raw`(?:\d+/\d+|0\.\d+|[1-9]\d*(?:\.\d+)?|px|\[[^\]]*\d[^\]]*\]|\d?xs|sm|md|lg|\d?xl|prose)`;

/** The rules: a name, what it refuses, and the pattern that finds it. */
export const RULES = [
  {
    name: "raw-colour",
    what: "a colour literal; use a semantic colour utility",
    pattern: /(?<![\w&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/,
  },
  {
    name: "palette-colour",
    what: "a Tailwind palette colour; use a semantic colour utility",
    pattern: new RegExp(`\\b(?:${PAINT})-(?:${PALETTE})-\\d{2,3}\\b|\\b(?:bg|text|border|ring|fill|stroke)-(?:white|black)\\b`),
  },
  {
    name: "px-spacing",
    what: "a pixel size or spacing; use the space scale or a density utility",
    pattern: new RegExp(`(?<![\\w-])-?(?:${BOX})-\\[-?\\d*\\.?\\d+px\\]|style=\\{\\{[^}]*\\d\\s*px`),
  },
  {
    name: "scale-step",
    what: "a Tailwind scale step or arbitrary value; use a semantic or component token utility",
    pattern: new RegExp(
      `(?<![\\w-])-?(?:${BOX})-${STEP}(?![\\w-])` +
        `|(?<![\\w-])-?(?:${BOX})-[a-z][\\w-]*/\\d` +
        String.raw`|(?<![\w-])text-(?:xs|sm|base|lg|\d?xl)(?![\w-])` +
        String.raw`|(?<![\w-])rounded(?:-[trblse]{1,2})?-(?:xs|sm|md|lg|\d?xl|full|\[[^\]]*\d[^\]]*\])(?![\w-])` +
        String.raw`|(?<![\w-])(?:leading-(?:none|tight|snug|normal|relaxed|loose|\d+)|tracking-(?:tighter|tight|normal|wide|wider|widest))(?![\w-])`,
    ),
  },
  {
    name: "primitive-token",
    what: "a primitive token; use a semantic or component token",
    pattern: /--am-primitive-|\bprimitive\.[a-z]/,
  },
  {
    name: "foreign-icon",
    what: "an icon from outside the set, which looks different on every platform; use `@allied/ui/icons`, and add what is missing to design/icons",
    pattern: /from\s+"(?:lucide-react|react-icons|@phosphor-icons\/|@heroicons\/|@tabler\/icons|@radix-ui\/react-icons)/,
  },
  {
    name: "unknown-line",
    what: "a line token that does not exist, so nothing sets its colour; use subtle, strong, input or focus",
    pattern: new RegExp(`\\b(?:${PAINT})(?:-[trblxy])?-line-(?!(?:subtle|strong|input|focus)(?![\\w-]))[a-z][\\w-]*`),
  },
];

/** The groups of a component library whose folders are `shared`, `web`, `mobile` and `desktop`, and the groups each may not take from. */
const APART = {
  shared: ["web", "mobile", "desktop"],
  web: ["mobile", "desktop"],
  mobile: ["web", "desktop"],
  desktop: ["web", "mobile"],
};

/** A context rendered as an element: only the newest React takes it, and the design tool loads the library in an older one. */
const CONTEXT_ELEMENT = /<\w*Context\s+value=/;

/**
 * The findings of a component library alone: a part of one group in another, or of any in a shared one, and a context
 * rendered without its Provider.
 */
export function lintGroups(text, file) {
  const group = /\/ui\/src\/(shared|web|mobile|desktop)\//.exec(file.replaceAll("\\", "/"))?.[1];
  if (!group) return [];
  const other = new RegExp(`from\\s+"(?:\\.\\./|@allied/ui/)(${APART[group].join("|")})/[^"]+"`);
  return text.split("\n").flatMap((line, index) => {
    const context = CONTEXT_ELEMENT.exec(line);
    if (context) {
      const what = "a context rendered as an element, which the design tool's older React does not take; use its Provider";
      return [{ file, line: index + 1, rule: "context-element", what, text: context[0] }];
    }
    const match = other.exec(line);
    if (!match) return [];
    const what = `a ${match[1]} part in a ${group} component; ${group === "shared" ? "shared components stand alone" : "move what both need to shared"}`;
    return [{ file, line: index + 1, rule: "group-import", what, text: match[0] }];
  });
}

/** The findings in one source text. */
export function lintText(text, file = "<text>") {
  const findings = [];
  text.split("\n").forEach((line, index) => {
    for (const rule of RULES) {
      const match = rule.pattern.exec(line);
      if (match) findings.push({ file, line: index + 1, rule: rule.name, what: rule.what, text: match[0] });
    }
  });
  return findings;
}

const EXTENSIONS = new Set([".ts", ".tsx", ".css", ".html"]);

function files(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path)
    .filter((name) => name !== "node_modules" && name !== "dist")
    .flatMap((name) => files(join(path, name)));
}

/** The findings in every source file under `paths`. */
export function lintPaths(paths) {
  return paths
    .flatMap(files)
    .filter((file) => EXTENSIONS.has(extname(file)))
    .flatMap((file) => {
      const text = readFileSync(file, "utf8");
      return [...lintText(text, file), ...lintGroups(text, file)];
    });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const findings = lintPaths(process.argv.slice(2));
  for (const f of findings) console.log(`${f.file}:${f.line} ${f.rule} ${f.text}: ${f.what}`);
  process.exit(findings.length === 0 ? 0 : 1);
}