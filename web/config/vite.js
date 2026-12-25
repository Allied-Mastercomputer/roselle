import { join } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

/**
 * The shared web packages. They ship TypeScript source and are imported by subpath, so the dev server serves them as
 * source: pre-bundled, each subpath would get its own copy of the modules it shares (React contexts among them).
 */
export const sourcePackages = [
  "@allied/harness-web",
  "@allied/remote",
  "@allied/tokens",
  "@allied/ui",
  "@allied/workshop",
];

/** The markdown pipeline the shared packages load lazily; its tokenizer pulls in a CommonJS module, so it is pre-bundled. */
const lazyDependencies = ["streamdown", "@streamdown/cjk",
  // the diff view's highlighter cache is CommonJS: the browser needs it bundled
  "@allied/ui > @pierre/diffs > lru_map",
];

/**
 * Packages a linked (`link:`) shared package imports: resolved once, from the package being built, since a linked
 * checkout has no node_modules of its own or other versions in it.
 */
export const linkedPeers = [
  "@allied/remote",
  "@allied/tokens",
  "@allied/ui",
  "@pierre/diffs",
  "@streamdown/cjk",
  "@tanstack/react-query",
  "class-variance-authority",
  "clsx",
  "cmdk",
  "lucide-react",
  "radix-ui",
  "react",
  "react-dom",
  "react-router",
  "shiki",
  "sonner",
  "streamdown",
  "tailwind-merge",
];

/** Production chunks: the framework, the router, the primitives and the markdown pipeline apart from the app. */
const chunkGroups = [
  { name: "react", test: /node_modules[\\/](?:react|react-dom|scheduler)[\\/]/ },
  { name: "router", test: /node_modules[\\/]react-router[\\/]/ },
  { name: "radix", test: /node_modules[\\/](?:radix-ui|@radix-ui)[\\/]/ },
  {
    name: "markdown",
    test: /node_modules[\\/](?:streamdown|@streamdown|marked|remend|unified|bail|trough|devlop|katex|(?:micromark|mdast|hast|remark|rehype|unist|vfile)[^\\/]*)[\\/]/,
  },
];

/** The Vitest projects: the app's tests in jsdom over `test/setup.ts`, and the lint tests (`test/lint`) in Node. */
const testProjects = [
  {
    extends: true,
    test: {
      name: "app",
      environment: "jsdom",
      include: ["src/**/*.test.{ts,tsx}"],
      setupFiles: ["./test/setup.ts"],
      // the token stylesheet is the one CSS file tests read (the shared test setup puts its properties on the root)
      css: { include: [/tokens\.css/] },
    },
  },
  {
    extends: true,
    test: { name: "lint", environment: "node", include: ["test/lint/**/*.test.ts"] },
  },
];

/** The host fences Host and Origin: the proxy names the host's own address and drops the page's origin. */
function hostProxy(target) {
  const options = {
    target,
    changeOrigin: true,
    configure: (proxy) => {
      for (const event of ["proxyReq", "proxyReqWs"]) {
        proxy.on(event, (request) => {
          request.removeHeader("origin");
        });
      }
    },
  };
  return { "/api": { ...options, ws: true }, "/connect": options };
}

/**
 * The Vite (and Vitest) config of a harness web package at `root` (its `vite.config.ts` passes
 * `import.meta.dirname`): React, Tailwind, the `@` alias for `src`, the shared packages served as source, the
 * production chunks and the test projects. `plugins` are the package's own; `host` is the
 * address of a running host the dev server passes `/api` and `/connect` to.
 */
export function harnessVite({ root, plugins = [], host }) {
  return {
    plugins: [react(), tailwindcss(), ...plugins],
    server: host === undefined ? {} : { proxy: hostProxy(host) },
    resolve: { alias: { "@": join(root, "src") }, dedupe: linkedPeers },
    optimizeDeps: { exclude: sourcePackages, include: lazyDependencies },
    build: {
      // the markdown pipeline is one chunk of about 580 kB, loaded with the first page that renders markdown
      chunkSizeWarningLimit: 640,
      rolldownOptions: { output: { codeSplitting: { groups: chunkGroups } } },
    },
    // the shared test setup imports CSS as text (`?inline`), which only Vite resolves: Vitest runs it through Vite
    test: { projects: testProjects, server: { deps: { inline: ["@allied/web-config"] } } },
  };
}