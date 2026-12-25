# @allied/web-config

The web setup every Allied harness app and workshop shares, taken by tag and path like the other web packages
(`github:Allied-Mastercomputer/roselle#vX.Y.Z&path:/design/tooling/config`). An app's UI and domain logic are its own; its
tooling, conventions and checks come from here, and `allied-web-setup` fails its check when it carries a copy.

| Import | For | An app's file |
|---|---|---|
| `@allied/web-config/eslint` | `harnessApp({ root, featureEdges })`: type-checked TypeScript, React, hooks, strict a11y, no JSX text, kebab-case files, no default exports, the layers of `src` (app, features, shared, mock), the colour rule | `eslint.config.js` |
| `@allied/web-config/prettier` | `harnessPrettier(root)`: 100 columns, Tailwind class order | `.prettierrc.mjs` |
| `@allied/web-config/prettierignore` | the files Prettier skips | `--ignore-path` in the format scripts |
| `@allied/web-config/tsconfig/app.json`, `…/node.json` | the compiler options | `tsconfig.app.json`, `tsconfig.node.json` (`extends`, plus `paths` and `include`) |
| `@allied/web-config/vite` | `harnessVite({ root, plugins, server })`: React, Tailwind, the `@` alias, the shared packages served as source, the linked peers deduped, the production chunks, the Vitest projects | `vite.config.ts` |
| `@allied/web-config/storybook` | `harnessStorybook({ allow })`: the stories, the a11y panel, no telemetry | `.storybook/main.ts` |
| `@allied/web-config/test-setup` | jsdom setup: matchers, cleanup, token properties, layout stubs | `test/setup.ts` (imports it first) |
| `@allied/web-config/versions.json` | the shared tool versions | (checked) |

Per app: routes, features, its theme, fixtures, Storybook port and extra Vite plugins (a mock host, a dev proxy).

## Kinds and scripts
`allied-web-setup app|workshop` (the `lint:setup` script) checks the scripts, the preset imports, the copies and the
versions. An **app** is a harness client with its screens in Storybook; a **workshop** is a Storybook of shared parts.

| Script | app | workshop |
|---|---|---|
| `check` | typecheck, lint, lint:tokens, lint:setup, format:check, test, build, build-storybook | typecheck, lint:setup, test (when it has one), build-storybook |
| `dev`, `dev:mock`, `build` | vite, vite --mode mock, vite build | |
| `typecheck` | `tsc -b` | `tsc --noEmit -p .` |
| `lint`, `lint:tokens`, `format`, `format:check`, `test` | eslint, allied-lint, prettier, vitest | |
| `storybook`, `storybook:lan` | `storybook dev -p <port>`, the same on 0.0.0.0 for other machines on the network | same |
| `build-storybook`, `shot`, `a11y` | the static build, allied-shot, allied-a11y | same |

Storybook ports: 6006 roselle, 6007 bethel, 6008 nyxora, 6009 herabergen.

## Nix
roselle's flake output `lib.web` (`nix/web.nix`): `pnpmDeps { pkgs, pname, root, packages, hash }` and
`check { pkgs, pname, src, pnpmDeps, pnpmRoot, dir }`, which runs the package's `check` in the sandbox.
