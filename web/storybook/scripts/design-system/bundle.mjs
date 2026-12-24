// The builds of the design system's components: the React libraries, the component bundle with its stylesheet and
// one script per preview, each a classic script over the globals the frame defines (React, ReactDOM, the namespace).
import { createRequire } from "node:module";
import { harnessVite, linkedPeers } from "@allied/web-config/vite";
import { build } from "vite";

const require = createRequire(import.meta.url);

/** The Tailwind plugins of the shared Vite preset. */
const tailwind = (root) =>
  harnessVite({ root })
    .plugins.flat()
    .filter((plugin) => plugin?.name?.startsWith("@tailwindcss/"));

/** The JSX runtime over `React.createElement`, for code compiled against `react/jsx-runtime`. */
const jsxRuntime = [
  "const React = globalThis.React;",
  "export const Fragment = React.Fragment;",
  "export function jsx(type, props, key) {",
  "  return React.createElement(type, key === undefined ? props : Object.assign({}, props, { key }));",
  "}",
  "export const jsxs = jsx;",
  "export const jsxDEV = jsx;",
].join("\n");

const runtimeIds = new Set(["react/jsx-runtime", "react/jsx-dev-runtime"]);

/** Resolves the JSX runtime to the shim above. */
const jsxShim = {
  name: "allied-jsx-shim",
  enforce: "pre",
  resolveId: (id) => (runtimeIds.has(id) ? `\0${id}` : null),
  load: (id) => (id.startsWith("\0react/jsx") ? jsxRuntime : null),
};

/** Globals of the modules a script reads from the page instead of bundling. */
const reactGlobals = {
  react: "React",
  "react-dom": "ReactDOM",
  "react-dom/client": "ReactDOM",
};

/**
 * Resolves each module of `globals` (id → global name) to a CommonJS module that is the page's global, so both
 * `import` and a dependency's `require` read it.
 */
const fromGlobals = (globals) => ({
  name: "allied-globals",
  enforce: "pre",
  resolveId: (id) => (Object.hasOwn(globals, id) ? `\0global:${id}` : null),
  load: (id) =>
    id.startsWith("\0global:")
      ? `module.exports = globalThis[${JSON.stringify(globals[id.slice(8)])}];`
      : null,
});

/** The one chunk and the CSS of an in-memory build. */
async function iife({ root, entry, name, globals, plugins = [], css = false }) {
  const result = await build({
    configFile: false,
    root,
    logLevel: "warn",
    mode: "production",
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    plugins: [jsxShim, fromGlobals(globals), ...(css ? tailwind(root) : []), ...plugins],
    resolve: { dedupe: linkedPeers },
    build: {
      write: false,
      minify: true,
      cssCodeSplit: false,
      lib: {
        entry,
        formats: ["iife"],
        name,
        fileName: () => "bundle.js",
        cssFileName: "bundle",
      },
      rolldownOptions: {
        // the "use client" lines of the packages mean nothing in a browser script
        onLog: (level, log, report) => log.code !== "MODULE_LEVEL_DIRECTIVE" && report(level, log),
        output: { codeSplitting: false },
      },
    },
  });
  const outputs = (Array.isArray(result) ? result : [result]).flatMap((one) => one.output);
  const chunk = outputs.find((output) => output.type === "chunk");
  const style = outputs.find(
    (output) => output.type === "asset" && output.fileName.endsWith(".css"),
  );
  return { js: chunk.code, css: style ? String(style.source) : "" };
}

/** The version of an installed package. */
export const versionOf = (name) => require(`${name}/package.json`).version;

/**
 * React and ReactDOM (the client entry merged in, as in React's old browser builds) as classic scripts defining
 * `window.React` and `window.ReactDOM`.
 */
export async function libraries({ root, scratch }) {
  const react = await iife({
    root,
    entry: await scratch("react.js", 'import React from "react";\nglobalThis.React = React;\n'),
    name: "AlliedReact",
    globals: {},
  });
  const reactDom = await iife({
    root,
    entry: await scratch(
      "react-dom.js",
      'import ReactDOM from "react-dom";\nimport * as client from "react-dom/client";\n' +
        "globalThis.ReactDOM = Object.assign({}, ReactDOM, client);\n",
    ),
    name: "AlliedReactDOM",
    globals: { react: "React" },
  });
  return { react: react.js, reactDom: reactDom.js };
}

/**
 * The view library's catalogues of every language and theme and its other highlighter engines, which the file and diff
 * views never reach (they register the code blocks' theme and languages and use the JavaScript engine): one script
 * has no lazy chunks, so these would be inlined whole. Each resolves to an empty module.
 */
const unreached = new Set([
  "shiki/langs",
  "shiki/wasm",
  "shiki/engine/oniguruma",
  "@pierre/highlights",
  "@pierre/highlights/themes",
  "@pierre/highlights/themes/loader",
  "@pierre/theming/themes",
]);

const emptyUnreached = {
  name: "empty-unreached",
  enforce: "pre",
  resolveId: (id) => (unreached.has(id) ? `\0unreached:${id}` : null),
  load: (id) => (id.startsWith("\0unreached:") ? "module.exports = {};" : null),
};

/** The component bundle: every export of `modules` on `window[namespace]`, and the built stylesheet. */
export async function components({ root, scratch, namespace, modules, extra, cssEntry }) {
  const lines = [
    `import ${JSON.stringify(cssEntry)};`,
    ...modules.map((id) => `export * from ${JSON.stringify(id)};`),
    ...extra,
  ];
  return iife({
    root,
    entry: await scratch("bundle.js", lines.join("\n") + "\n"),
    name: namespace,
    globals: reactGlobals,
    plugins: [emptyUnreached],
    css: true,
  });
}

/** One preview's script: `source` compiled with `imports` (module id → global) read from the page. */
export async function preview({ root, scratch, file, source, imports }) {
  const globals = { ...reactGlobals, ...imports };
  const { js } = await iife({
    root,
    entry: await scratch(file, source),
    name: "AlliedPreview",
    globals,
  });
  return js;
}
