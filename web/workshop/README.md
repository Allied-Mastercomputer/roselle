# @allied/workshop

The parts every Allied Storybook shares, taken by tag and path like the other web packages:

- `@allied/workshop/look`: `withLook` (a decorator that puts the toolbar's theme, mode and density on `<html>`),
  `lookGlobalTypes(extraThemes)` and `lookInitialGlobals(theme)` for `.storybook/preview.tsx`;
- `allied-shot`: headless screenshots of stories into `shots/`;
- `allied-a11y`: axe over every story; a rule a story breaks on purpose goes into `a11y-allowed.json` with its reason.

Both commands run in the Storybook package (`"shot": "allied-shot"` in its scripts), build it when it has no
`storybook-static/` yet, and take `--theme`, `--mode`, `--density`, `--build` and story ids or id prefixes. The
browser is `$CHROME`, else the first of chromium, google-chrome-stable, google-chrome on the PATH.
