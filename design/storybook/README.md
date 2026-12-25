# Allied design workshop (Storybook)

The design system as it runs: token pages read from `@allied/tokens` at run time, and every `@allied/ui` component
on the real tokens. The toolbar switches the shared theme, light or dark, and the density, the way an app sets them on
`<html>` (`data-theme`, `.dark`, `data-density`).

```sh
pnpm install
pnpm storybook                 # http://localhost:6006 (storybook:lan: on 0.0.0.0 for other machines)
pnpm build-storybook           # storybook-static/
pnpm shot                      # every story → shots/*.png (headless Chrome; $CHROME to choose one)
pnpm shot components-button --theme nord --mode dark --density compact
pnpm a11y                      # axe over every story (same flags as shot); exits 1 on a violation
                               # (shot and a11y are @allied/workshop's allied-shot and allied-a11y)
pnpm test                      # every @allied/ui component has a story; the design system's components are fresh
pnpm design-system             # builds design/design-system components/ and fonts/ (below)
pnpm design-system:look        # renders each component card as the design system frames it → shots/design-system/
```

The gate runs `pnpm check`: the type check, the shared-setup check, `pnpm test` and the static build. `pnpm a11y` needs a browser and runs locally: run it
on the themes a change touches before committing. A rule a story breaks on purpose goes into `a11y-allowed.json` with
its reason.

`@allied/ui` and `@allied/tokens` are linked from this repo, so an edit to a component shows at once. Their peer
packages come from this package (the shared Vite preset's `dedupe`, TypeScript `paths`); keep the versions here equal to
`design/ui`'s. The Vite, Storybook and TypeScript configs are `@allied/web-config`'s presets.

Stories live in `src/`: `tokens/` for the token pages, `components/` for one file per component, named after its
source file in `design/ui/src`. Overlays (dialogs, menus, sheets, popovers) open by default so a screenshot shows them. Stories use token
utilities and `var(--am-…)` only, like the components (`@allied/lint`).

## The design system's components

`pnpm design-system` (`scripts/design-system/`) builds the components of `design/design-system` from `@allied/ui` and the
stories here: `components/bundle.js` (every export on `window.Allied`, one classic script over the page's React),
`bundle.css` (Tailwind over the shared theme; the variables the design system's `tokens.css` lacks are added),
`index.d.ts` and each component's `README.md` (read from the TypeScript source and its doc comments), React and
ReactDOM 19 as scripts in `components/lib/` (line 1 of each is its entry for the index's `libraries`), and a `preview.html` per component that mounts its
stories. It also copies the faces of the four font families into `fonts/` and lists them (characters and weights) in
`crates/am-tokens-gen/fonts.json` and, under the names the token stacks use, in `.storybook/fonts.css`, which the
workshop loads; when that list changes, am-tokens-gen writes it into `tokens.json` and `tokens.css`
(`AM_TOKENS_BLESS=1 cargo test -p am-tokens-gen --test outputs`, which the build reminds of). `scripts/design-system/cards.mjs` holds each card's height and, for an overlay that covers the frame, the one
story shown; `pnpm design-system:look` renders every card in headless Chrome, reports script errors and the measured
heights, and writes screenshots (`--theme <id>` for another theme). `pnpm test` fails while the committed files differ
from a fresh build, so run `pnpm design-system` after changing a component, a story, the tokens or a font package.