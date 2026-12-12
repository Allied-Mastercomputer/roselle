import { createRequire } from "node:module";
import { join } from "node:path";
import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import boundaries from "eslint-plugin-boundaries";
import checkFile from "eslint-plugin-check-file";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";
import { noRawColour } from "./eslint/no-raw-colour.js";

/** The lint rules of the harness apps that no published plugin has. */
export const local = {
  meta: { name: "local" },
  rules: { "no-raw-colour": noRawColour },
};

/**
 * The layers of `src` and the imports each may make: the app (the composition root) imports features through their
 * `index.ts`, shared code and the mock host; a feature imports shared code and the features `featureEdges` lists for
 * it, through their `index.ts`; shared code and the mock host import shared code.
 */
function architecture(featureEdges) {
  return {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { boundaries },
    settings: {
      "import/resolver": { typescript: { project: "./tsconfig.app.json" } },
      "boundaries/include": ["src/**/*"],
      "boundaries/elements": [
        { type: "app", pattern: "src/app" },
        { type: "feature", pattern: "src/features/*", capture: ["feature"] },
        { type: "shared", pattern: "src/shared/*", capture: ["segment"] },
        { type: "mock", pattern: "src/mock" },
      ],
    },
    rules: {
      "boundaries/no-unknown-files": "error",
      "boundaries/no-unknown-dependencies": "error",
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          message: "{{ from.element.type }} may not import {{ to.element.type }} here",
          policies: [
            { allow: { dependency: { relationship: { to: "internal" } } } },
            {
              from: { element: { type: "app" } },
              allow: [
                { to: { element: { type: "feature", fileInternalPath: "index.ts" } } },
                { to: { element: { type: "shared" } } },
                { to: { element: { type: "mock" } } },
              ],
            },
            {
              from: { element: { type: "feature" } },
              allow: { to: { element: { type: "shared" } } },
            },
            ...Object.entries(featureEdges).map(([from, to]) => ({
              from: { element: { type: "feature", captured: { feature: from } } },
              allow: {
                to: {
                  element: {
                    type: "feature",
                    captured: to.map((feature) => ({ feature })),
                    fileInternalPath: "index.ts",
                  },
                },
              },
            })),
            {
              from: { element: { type: ["shared", "mock"] } },
              allow: { to: { element: { type: "shared" } } },
            },
          ],
        },
      ],
    },
  };
}

/** The version of React the package at `root` uses; "detect" where it has none (this package's own tests). */
function reactVersionAt(root) {
  try {
    return createRequire(join(root, "package.json"))("react/package.json").version;
  } catch {
    return "detect";
  }
}

/**
 * The ESLint config of a harness app at `root` (its `eslint.config.js` passes `import.meta.dirname`).
 * `featureEdges` names, for each feature, the features it may import; a new edge is a reviewed change.
 */
export function harnessApp({ root, featureEdges = {} }) {
  const reactVersion = reactVersionAt(root);
  return defineConfig(
    globalIgnores(["dist", "coverage", "storybook-static", "shots"]),
    {
      files: ["**/*.{js,mjs,ts,tsx}"],
      extends: [
        js.configs.recommended,
        tseslint.configs.strictTypeChecked,
        tseslint.configs.stylisticTypeChecked,
      ],
      languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: root } },
      plugins: { "check-file": checkFile },
      rules: {
        "check-file/filename-naming-convention": [
          "error",
          { "**/*.{js,ts,tsx}": "KEBAB_CASE" },
          { ignoreMiddleExtensions: true },
        ],
        "check-file/folder-naming-convention": ["error", { "src/**/": "KEBAB_CASE" }],
        "no-restricted-exports": [
          "error",
          { restrictDefaultExports: { direct: true, named: true, defaultFrom: true, namedFrom: true } },
        ],
      },
    },
    {
      files: ["src/**/*.{ts,tsx}"],
      extends: [
        react.configs.flat.recommended,
        react.configs.flat["jsx-runtime"],
        reactHooks.configs.flat["recommended-latest"],
        jsxA11y.flatConfigs.strict,
      ],
      languageOptions: { globals: globals.browser },
      settings: { react: { version: reactVersion } },
      rules: {
        "react/prop-types": "off",
        "react/jsx-no-literals": ["error", { noStrings: true, ignoreProps: true }],
      },
    },
    {
      files: ["src/**/*.{ts,tsx}"],
      plugins: { local },
      rules: { "local/no-raw-colour": "error" },
    },
    {
      files: ["src/**/*.test.{ts,tsx}", "test/**/*.{ts,tsx}"],
      rules: { "react/jsx-no-literals": "off" },
    },
    {
      // Storybook, Vite, ESLint and Prettier read their config file's default export, and a story file's
      files: ["src/**/*.stories.tsx", ".storybook/*.{ts,tsx}", "*.config.{js,ts}", ".prettierrc.mjs"],
      rules: { "no-restricted-exports": "off" },
    },
    architecture(featureEdges),
    {
      files: ["*.config.{js,ts}", ".prettierrc.mjs", "test/lint/**/*.ts"],
      languageOptions: { globals: globals.node },
    },
    {
      files: ["**/*.{js,mjs}"],
      extends: [tseslint.configs.disableTypeChecked],
    },
    prettier,
  );
}
