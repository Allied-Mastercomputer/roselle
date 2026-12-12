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
pnpm test                      # every @allied/ui component has a story
```

The gate runs `pnpm check`: the type check, the shared-setup check, `pnpm test` and the static build. `pnpm a11y` needs a browser and runs locally: run it
on the themes a change touches before committing. A rule a story breaks on purpose goes into `a11y-allowed.json` with
its reason.

`@allied/ui` and `@allied/tokens` are linked from this repo, so an edit to a component shows at once. Their peer
packages come from this package (the shared Vite preset's `dedupe`, TypeScript `paths`); keep the versions here equal to
`web/ui`'s. The Vite, Storybook and TypeScript configs are `@allied/web-config`'s presets.

Stories live in `src/`: `tokens/` for the token pages, `components/` for one file per component, named after its
source file in `web/ui/src`. Overlays (dialogs, menus, sheets, popovers) open by default so a screenshot shows them. Stories use token
utilities and `var(--am-…)` only, like the components (`@allied/lint`).
