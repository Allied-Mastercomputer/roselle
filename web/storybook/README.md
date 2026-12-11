# Allied design workshop (Storybook)

The design system as it runs: token pages read from `@allied/tokens` at run time, and every `@allied/ui` component
on the real tokens. The toolbar switches the shared theme, light or dark, and the density, the way an app sets them on
`<html>` (`data-theme`, `.dark`, `data-density`).

```sh
pnpm install
pnpm dev                       # http://localhost:6006
pnpm build                     # storybook-static/
pnpm shot                      # every story → shots/*.png (headless Chrome; $CHROME to choose one)
pnpm shot components-button --theme nord --mode dark --density compact
```

`@allied/ui` and `@allied/tokens` are linked from this repo, so an edit to a component shows at once. Their peer
packages come from this package (Vite `dedupe`, TypeScript `paths`); keep the versions here equal to `web/ui`'s.

Stories live in `src/`: `tokens/` for the token pages, `components/` for one file per component. Stories use token
utilities and `var(--am-…)` only, like the components (`@allied/lint`).
