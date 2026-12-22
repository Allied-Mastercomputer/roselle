# Allied Design System

The shared design system of the Allied-Mastercomputer apps: one set of semantic tokens for colour, type, density,
shape, elevation and motion, used by every web and terminal surface.

**Source of truth.** The tokens live in roselle (`crates/am-tokens-gen/tokens`, DTCG). `am-tokens-gen` generates
`tokens.json` and `tokens.css` in this folder with the other outputs; `pnpm design-system` in `web/storybook` builds
`components/` from `@allied/ui` and its stories and copies `fonts/` from the font packages; this README and the
cover are written by hand.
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

Three families: sans (Geist, then Inter, with CJK fallbacks) for interface text, serif (Noto Serif SC) for long-form
prose, mono (Geist Mono, then JetBrains Mono) for code. The six faces (Geist, Geist Mono, Inter, JetBrains Mono, Noto
Sans SC, Noto Serif SC) are in `fonts/`, with variable weights, upright only, each split by character range so a page loads only the parts its text needs; past
them each stack falls back to system faces. Text styles come in four kinds, each at a few sizes, with
line height, weight and letter spacing set together: copy (13, 14, 16) for running text, label (12, 13, 14, and mono
12 and 13) for single lines, button (12, 14, 16, weight 500) for controls, heading (14 to 32, weight 600, tighter
letter spacing as they grow). Roles name the ones an app reaches for: display, title, heading, body, secondary,
label, caption (sans), prose (serif), code and code-inline (mono), and markdown-h1 to h3 for rendered headings.

## Where the foundations come from

One documented reference system is the spine: its neutral scale, text styles, materials, control sizes and spacing
are taken whole, from its published values and from what its own pages render, never retuned by eye. Another source
is used only where the spine has nothing: glass for floating layers and the stacking order of the layers
that float over a page. Colour roles keep their names; only the neutral steps under them changed.

- Neutral scale: ten steps by role (100-300 grounds, 400-600 borders, 700-800 strong fills, 900 secondary text, 1000
  primary text), plus two page grounds; every step flips with the ground.
- Materials: each elevation is one shadow list: a 1px ring, the shadows, and an outer 1px ring in the frame colour.
  On-page levels (base, small, medium, large) and floating ones (tooltip, menu, modal, fullscreen).
- Controls: 32, 36 and 40px high with 6, 10 and 14px side padding.
- The accent is the palette's own, kept for links, focus and a few marks.

## Syntax roles

Code is coloured by sixteen `color.syntax.*` roles, each named after the tree-sitter highlight capture it stands for, so
an editor theme, a terminal and a web page can colour the same code the same way. Every theme sets all sixteen.

| Role | Captures | Role | Captures |
|---|---|---|---|
| keyword | `@keyword` | constant | `@constant`, `@boolean` |
| string | `@string` | builtin | `@variable.builtin`, `@function.builtin`, `@type.builtin` |
| comment | `@comment` | property | `@property`, `@variable.member` |
| number | `@number`, `@float` | attribute | `@attribute` |
| function | `@function`, `@function.method` | tag | `@tag` |
| type | `@type`, `@module` | parameter | `@variable.parameter` |
| variable | `@variable` | escape | `@string.escape`, `@string.regexp` |
| operator | `@operator` | punctuation | `@punctuation.*` |

`CodeBlock` maps text-mate scopes onto the same roles, so its colours follow the theme.

## Density

Comfortable by default; a `data-density="compact"` context tightens spacing, control heights and icon sizes. Each
spacing token's note gives its compact value.

## Layers

The tokens are a shared core. An app sets `data-layer` (`workspace`, `reading`) on a container to lay its own shape,
type and spacing over the core; a layer never changes colour. Compact density keeps its own values in every layer.

## Glass

Each glass level is a class, `am-material-glass-<level>`: a translucent fill, a hairline border, a backdrop blur with
saturation and brightness, and a shadow. Its parts are the `am-glass-<level>-*` properties, per theme.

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
  for the page (`window.React`, `window.ReactDOM` with `createRoot`); line 1 of each is its entry for the index's
  `libraries`.
- A tooltip, `IconButton` among them, needs a `TooltipProvider` above it; toasts need one `Toaster` on the page.

## Not shown

- The light variants of the six shared themes (eight themes at most here).
- Primitive tokens (`--am-primitive-*`: colour scales, space, radius, shadow, layer, breakpoint, size, duration).

## Third-party fonts

The files in `fonts/` are copied unchanged from their `@fontsource-variable` packages and are licensed under the SIL
Open Font License 1.1, whose text follows. The copyright lines are those the fonts carry.

| Family | Copyright |
|---|---|
| Geist | Copyright 2024 The Geist Project Authors (https://github.com/vercel/geist-font) |
| Geist Mono | Copyright 2024 The Geist Project Authors (https://github.com/vercel/geist-font) |
| Inter | Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter) |
| JetBrains Mono | Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono) |
| Noto Sans SC | (c) 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source' |
| Noto Serif SC | (c) 2017-2024 Adobe (http://www.adobe.com/) |

### SIL Open Font License 1.1

```text
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```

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