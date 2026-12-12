// What a harness web package must look like: its scripts, the config files that import the shared presets, the
// copies it must not carry and the tool versions it pins.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const versions = JSON.parse(readFileSync(new URL("../versions.json", import.meta.url), "utf8"));
const ignorePath = "./node_modules/@allied/web-config/prettierignore";

/** A Storybook port of the package's own (the table is in the README) and the dev server's flags. */
const storybookDev = /^storybook dev -p \d{4} --disable-telemetry$/;
const storybookLan = /^storybook dev -p \d{4} --host 0\.0\.0\.0 --disable-telemetry$/;
const storybookScripts = {
  storybook: storybookDev,
  "storybook:lan": storybookLan,
  "build-storybook": "storybook build -o storybook-static --disable-telemetry --quiet",
  shot: "allied-shot",
  a11y: "allied-a11y",
};

/** The kinds of web package: an app (a harness client with its screens in Storybook) and a workshop (a Storybook of shared parts). */
export const kinds = {
  app: {
    scripts: {
      dev: "vite",
      "dev:mock": "vite --mode mock",
      build: "vite build",
      typecheck: "tsc -b",
      lint: "eslint --max-warnings 0 .",
      "lint:tokens": "allied-lint src",
      "lint:setup": "allied-web-setup app",
      format: `prettier --write . --ignore-path ${ignorePath}`,
      "format:check": `prettier --check . --ignore-path ${ignorePath}`,
      test: "vitest run",
      ...storybookScripts,
      check:
        "pnpm typecheck && pnpm lint && pnpm lint:tokens && pnpm lint:setup && pnpm format:check && pnpm test && pnpm build && pnpm build-storybook",
    },
    presets: {
      "eslint.config.js": "@allied/web-config/eslint",
      ".prettierrc.mjs": "@allied/web-config/prettier",
      "vite.config.ts": "@allied/web-config/vite",
      ".storybook/main.ts": "@allied/web-config/storybook",
      "tsconfig.app.json": "@allied/web-config/tsconfig/app.json",
      "tsconfig.node.json": "@allied/web-config/tsconfig/node.json",
      "test/setup.ts": "@allied/web-config/test-setup",
    },
    tools: [
      "eslint",
      "prettier",
      "typescript",
      "vite",
      "vitest",
      "jsdom",
      "tailwindcss",
      "storybook",
      "@storybook/react-vite",
      "@storybook/addon-a11y",
    ],
  },
  workshop: {
    scripts: {
      typecheck: "tsc --noEmit -p .",
      "lint:setup": "allied-web-setup workshop",
      ...storybookScripts,
      // a workshop with tests of its own (a story for every component) runs them before the build
      check: (scripts) =>
        scripts.test === undefined
          ? "pnpm typecheck && pnpm lint:setup && pnpm build-storybook"
          : "pnpm typecheck && pnpm lint:setup && pnpm test && pnpm build-storybook",
    },
    presets: {
      "vite.config.ts": "@allied/web-config/vite",
      ".storybook/main.ts": "@allied/web-config/storybook",
      "tsconfig.json": "@allied/web-config/tsconfig/app.json",
    },
    tools: ["typescript", "vite", "tailwindcss", "storybook", "@storybook/react-vite", "@storybook/addon-a11y"],
  },
};

/** Files a package must not carry: the shared presets cover them. */
const copies = [
  ".prettierrc",
  ".prettierrc.json",
  ".prettierignore",
  "eslint/local-plugin.js",
  "eslint/no-raw-colour.js",
];

/** The problems of the web package in `dir` as a `kind` package; none when it follows the shared setup. */
export function checkSetup(dir, kind) {
  const rules = kinds[kind];
  if (!rules) return [`unknown kind ${kind}: one of ${Object.keys(kinds).join(", ")}`];
  const problems = [];
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const scripts = pkg.scripts ?? {};
  for (const [name, rule] of Object.entries(rules.scripts)) {
    const want = typeof rule === "function" ? rule(scripts) : rule;
    const have = scripts[name];
    if (have === undefined) problems.push(`script ${name} is missing`);
    else if (typeof want === "string" ? have !== want : !want.test(have))
      problems.push(`script ${name} is "${have}", the shared setup has "${String(want)}"`);
  }
  for (const [path, preset] of Object.entries(rules.presets)) {
    const file = join(dir, path);
    if (!existsSync(file)) problems.push(`${path} is missing: it imports ${preset}`);
    else if (!readFileSync(file, "utf8").includes(preset)) problems.push(`${path} does not use ${preset}`);
  }
  for (const path of copies)
    if (existsSync(join(dir, path))) problems.push(`${path} is a copy of a shared preset: remove it`);
  const pinned = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const tool of rules.tools)
    if (pinned[tool] === undefined) problems.push(`${tool} is not a dependency`);
  for (const [name, version] of Object.entries(pinned))
    if (name in versions && version !== versions[name])
      problems.push(`${name} is ${version}, the shared version is ${versions[name]}`);
  return problems;
}
