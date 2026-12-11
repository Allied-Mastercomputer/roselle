#!/usr/bin/env node
// The web lint: components speak in tokens. It refuses a raw colour, a pixel spacing or size, and a primitive token
// in the source of a component; a utility over the semantic, component and space tokens is the way to say it.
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
    name: "primitive-token",
    what: "a primitive token; use a semantic or component token",
    pattern: /--am-primitive-|\bprimitive\.[a-z]/,
  },
];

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
    .flatMap((file) => lintText(readFileSync(file, "utf8"), file));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const findings = lintPaths(process.argv.slice(2));
  for (const f of findings) console.log(`${f.file}:${f.line} ${f.rule} ${f.text}: ${f.what}`);
  process.exit(findings.length === 0 ? 0 : 1);
}
