# Third-party colours

The shared themes in `tokens/themes/` use the published colours of these palettes. The theme files are derived from
the palettes in `tokens/palettes/` by `am_tokens_gen::seed` (`AM_TOKENS_BLESS=1 cargo test -p am-tokens-gen --test seed`);
lightness may be moved where a declared contrast pair needs it, and each theme file says which roles moved.

| Theme | Variants | Source | Licence |
|---|---|---|---|
| `catppuccin` | Latte, Mocha | catppuccin/palette | MIT, Copyright (c) 2021 Catppuccin |
| `github` | Light, Dark Dimmed | primer/primitives (Copyright (c) 2018 GitHub Inc.) and primer/github-vscode-theme (Copyright (c) 2020 Primer) | MIT |
| `gruvbox` | light, dark (medium contrast) | morhetz/gruvbox, Pavel Pertsev | MIT/X11, as stated in its README |
| `nord` | Snow Storm light (built here from the Snow Storm colours), Polar Night dark | nordtheme/nord | MIT, Copyright (c) 2016-present Sven Greb |
| `rose-pine` | Dawn, Main | rose-pine/rose-pine-palette | MIT, Copyright (c) mvllow |
| `tokyo-night` | Day, Night | enkia/tokyo-night-vscode-theme (Copyright (c) 2018-present Enkia), colours as published in folke/tokyonight.nvim | MIT; the nvim port is Apache-2.0 |

## MIT licence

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

## Apache License 2.0 (folke/tokyonight.nvim)

The Tokyo Night colours are read from folke/tokyonight.nvim, which is licensed under the Apache License, Version 2.0
(https://www.apache.org/licenses/LICENSE-2.0). Only colour values are used.
