// Syntax highlighting for code blocks: a small Shiki core with a theme whose colours are the design system's syntax
// roles, so every theme colours code its own way. Languages load on first use. The file and diff views share the theme
// and the languages (code-view.ts).

import {
  createHighlighterCore,
  type DynamicImportLanguageRegistration,
  type HighlighterCore,
  type ThemeRegistration,
} from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

/** One coloured run of text in a line. */
export interface Token {
  readonly content: string;
  readonly color?: string | undefined;
  readonly italic?: boolean | undefined;
}

const role = (name: string) => `var(--am-color-syntax-${name})`;

/** Text-mate scopes on the syntax roles, each role named after the tree-sitter capture it stands for. */
export const theme: ThemeRegistration = {
  name: "allied",
  type: "dark",
  colors: { "editor.foreground": role("variable"), "editor.background": "transparent" },
  tokenColors: [
    { scope: ["variable", "variable.other.readwrite", "meta.definition.variable"], settings: { foreground: role("variable") } },
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: role("comment"), fontStyle: "italic" } },
    { scope: ["keyword", "storage", "storage.type", "storage.modifier", "keyword.control"], settings: { foreground: role("keyword") } },
    { scope: ["keyword.operator", "punctuation.accessor"], settings: { foreground: role("operator") } },
    { scope: ["punctuation", "meta.brace", "punctuation.separator", "punctuation.terminator"], settings: { foreground: role("punctuation") } },
    { scope: ["string", "string.quoted", "string.template"], settings: { foreground: role("string") } },
    { scope: ["constant.character.escape", "string.regexp", "punctuation.definition.template-expression", "constant.other.placeholder"], settings: { foreground: role("escape") } },
    { scope: ["constant.numeric"], settings: { foreground: role("number") } },
    { scope: ["constant.language", "constant.other", "variable.other.constant", "variable.other.enummember", "support.constant"], settings: { foreground: role("constant") } },
    { scope: ["entity.name.function", "support.function", "meta.function-call.generic"], settings: { foreground: role("function") } },
    { scope: ["entity.name.type", "entity.name.class", "entity.name.namespace", "support.type", "support.class", "entity.other.inherited-class"], settings: { foreground: role("type") } },
    { scope: ["variable.parameter", "meta.parameter"], settings: { foreground: role("parameter") } },
    { scope: ["variable.other.property", "variable.other.object.property", "support.type.property-name", "meta.object-literal.key", "entity.name.tag.yaml"], settings: { foreground: role("property") } },
    { scope: ["entity.other.attribute-name", "meta.decorator", "entity.name.function.decorator", "meta.attribute"], settings: { foreground: role("attribute") } },
    { scope: ["entity.name.tag", "punctuation.definition.tag"], settings: { foreground: role("tag") } },
    { scope: ["variable.language", "support.variable", "support.function.builtin", "entity.name.type.primitive", "keyword.type"], settings: { foreground: role("builtin") } },
    { scope: ["markup.heading", "markup.bold"], settings: { foreground: role("keyword"), fontStyle: "bold" } },
    { scope: ["markup.italic"], settings: { fontStyle: "italic" } },
    { scope: ["markup.inline.raw", "markup.fenced_code"], settings: { foreground: role("string") } },
    { scope: ["markup.underline.link", "string.other.link"], settings: { foreground: role("function") } },
    { scope: ["markup.inserted", "meta.diff.header.to-file"], settings: { foreground: role("string") } },
    { scope: ["markup.deleted", "meta.diff.header.from-file"], settings: { foreground: role("tag") } },
    { scope: ["meta.diff.range", "meta.diff.header"], settings: { foreground: role("comment") } },
  ],
};

/** The languages a block can be highlighted in, by their usual names in a code fence. */
export const languages: Record<string, DynamicImportLanguageRegistration> = {
  typescript: () => import("shiki/langs/typescript.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
  toml: () => import("shiki/langs/toml.mjs"),
  shellscript: () => import("shiki/langs/shellscript.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  rust: () => import("shiki/langs/rust.mjs"),
  go: () => import("shiki/langs/go.mjs"),
  java: () => import("shiki/langs/java.mjs"),
  csharp: () => import("shiki/langs/csharp.mjs"),
  dart: () => import("shiki/langs/dart.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
};

const aliases: Record<string, string> = {
  ts: "typescript", js: "javascript", mjs: "javascript", cjs: "javascript", yml: "yaml", sh: "shellscript",
  bash: "shellscript", zsh: "shellscript", shell: "shellscript", console: "shellscript", py: "python", rs: "rust",
  cs: "csharp", md: "markdown", patch: "diff",
};

/** The language a fence's name stands for, when it is one the blocks highlight. */
export function languageOf(name: string | undefined): string | undefined {
  if (!name) return undefined;
  const key = name.toLowerCase();
  const id = aliases[key] ?? key;
  return id in languages ? id : undefined;
}

let core: Promise<HighlighterCore> | undefined;
const loaded = new Map<string, Promise<void>>();

function highlighter(): Promise<HighlighterCore> {
  core ??= createHighlighterCore({ themes: [theme], langs: [], engine: createJavaScriptRegexEngine() });
  return core;
}

/** The coloured lines of `code` in `language`, or `undefined` when the language is not one the blocks highlight. */
export async function highlight(code: string, language: string | undefined): Promise<Token[][] | undefined> {
  const id = languageOf(language);
  const load = id ? languages[id] : undefined;
  if (!id || !load) return undefined;
  const h = await highlighter();
  let pending = loaded.get(id);
  if (!pending) {
    pending = load().then((mod) => h.loadLanguage(mod.default));
    loaded.set(id, pending);
  }
  await pending;
  return h.codeToTokensBase(code, { lang: id, theme: "allied" }).map((line) =>
    line.map((t) => ({ content: t.content, color: t.color, italic: ((t.fontStyle ?? 0) & 1) === 1 })),
  );
}
