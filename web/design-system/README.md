# Allied Design System

The shared design system of the Allied-Mastercomputer apps: one set of semantic tokens for colour, type, density,
shape, elevation and motion, used by every web and terminal surface.

**Source of truth.** The tokens live in roselle (`crates/am-tokens-gen/tokens`, DTCG). `am-tokens-gen` generates
`tokens.json` and `tokens.css` in this folder with the other outputs; `pnpm design-system` in `web/storybook` builds
`components/` and `manifest.json` from `@allied/ui` and its stories; this README and the cover are written by hand.
Change a value or a component at its source and regenerate; an edit made to a copy of this folder is lost at the next
sync.
The version is in `tokens.json` (`meta.ref`).

## Rules

- Use semantic tokens only (`--am-color-surface-raised`, `--am-density-padding-x`, `.am-typography-body`). Never
  a raw colour, a primitive (`--am-primitive-*`) or a numeric scale step.
- An app may change a token's value for the whole app (its own theme layer). One screen differing from another is
  not allowed.
- Where a role is missing, add it to the token source in roselle rather than using a literal value.
- Text meets 4.5:1 on its surface in every theme; the generator moves lightness where a declared contrast pair needs it.

## Themes

In code a theme is two attributes: `data-mode="light|dark"` and `data-theme="<name>"` (absent = neutral). This
system shows eight of the fourteen combinations: neutral light and dark, and the dark variant of each shared theme
(`catppuccin-dark`, `github-dark`, `gruvbox-dark`, `nord-dark`, `rose-pine-dark`, `tokyo-night-dark`). The
light variants of the shared themes exist in roselle and are not shown here.

## Colour roles

Colours are named `am-color-<group>-<role>`: surface (grounds and layers), text, line (borders and dividers), accent,
status (waiting, running, success, danger, warning, info; each as fg, bg and border), diff, gutter, harness, chart,
syntax, markdown, tool, agent, studio, shimmer and wordmark.

## Typography

Three families: sans (Inter with CJK fallbacks) for interface text, serif (Noto Serif SC) for long-form prose, mono
(JetBrains Mono) for code. Fonts are not bundled; each stack falls back to system faces. Roles: display, title,
heading, body, label, caption (sans), prose (serif), code (mono).

## Density

Comfortable by default; a `data-density="compact"` context tightens spacing, control heights and icon sizes. Each
spacing token's note gives its compact value.

## Motion

Durations, delays and easings are listed in their own sections, as `am-motion-<name>-duration`, `-delay` and
`-easing` (fade, slide, expand, exit); `var(--am-motion-<name>)` in code is the three as one transition shorthand.
Every duration is 0ms under `prefers-reduced-motion: reduce`.

## Components

The components of `@allied/ui`, each with a live preview made from its stories in the design workshop and a README
generated from its source (what it is for, its props, its parts).

- `components/bundle.js` puts every component and part on `window.Allied` (`Allied.Button`, `Allied.DialogContent`),
  with `Allied.toast` for toasts and `Allied.cn` for joining class names; `components/index.d.ts` types them.
- `components/bundle.css` holds the components' styles, read through the tokens above. Their `dark:` styles follow the
  dark themes here (`dark`, `*-dark`) as well as `data-mode="dark"`.
- The components use React 19, which has no ready browser build: `components/lib/` holds React and ReactDOM 19 built
  for the page (`window.React`, `window.ReactDOM` with `createRoot`), listed in `manifest.json`.
- A tooltip, `IconButton` among them, needs a `TooltipProvider` above it; toasts need one `Toaster` on the page.

## Not shown

- The light variants of the six shared themes (eight themes at most here).
- Primitive tokens (`--am-primitive-*`: colour scales, space, radius, shadow, layer, breakpoint, size, duration).

## Third-party colours

| Theme | Variants | Source | Licence |
|---|---|---|---|
| `catppuccin` | Latte, Mocha | catppuccin/palette | MIT, Copyright (c) 2021 Catppuccin |
| `github` | Light, Dark Dimmed | primer/primitives (Copyright (c) 2018 GitHub Inc.) and primer/github-vscode-theme (Copyright (c) 2020 Primer) | MIT |
| `gruvbox` | light, dark (medium contrast) | morhetz/gruvbox, Pavel Pertsev | MIT/X11, as stated in its README |
| `nord` | Snow Storm light (built here from the Snow Storm colours), Polar Night dark | nordtheme/nord | MIT, Copyright (c) 2016-present Sven Greb |
| `rose-pine` | Dawn, Main | rose-pine/rose-pine-palette | MIT, Copyright (c) mvllow |
| `tokyo-night` | Day, Night | enkia/tokyo-night-vscode-theme (Copyright (c) 2018-present Enkia), colours as published in folke/tokyonight.nvim | MIT; the nvim port is Apache-2.0 |

### MIT licence

Permission is hereby granted, free of charge, to any person obtaining a copy of these colour definitions and
associated documentation files (the "Software"), to deal in the Software without restriction, including without
limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the
Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notices and this permission notice shall be included in all copies or substantial portions of
the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

### Apache License 2.0 (folke/tokyonight.nvim)

The Tokyo Night colours are read from folke/tokyonight.nvim, which is licensed under the Apache License, Version 2.0
(https://www.apache.org/licenses/LICENSE-2.0). Only colour values are used.
