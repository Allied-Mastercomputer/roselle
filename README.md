<p align="center">
  <img src="docs/assets/readme/logo.svg" alt="roselle" width="480">
</p>

# roselle

Design crates for terminal AI harnesses: the tokens, pets and widgets an application draws with, and nothing of any
one application.

roselle is the design layer of [Allied Mastercomputer](https://github.com/Allied-Mastercomputer). It is written in
Rust on [ratatui](https://ratatui.rs), and only `am-tui-kit` depends on a rendering library.

## Crates

| Crate | Purpose |
|---|---|
| `am-tokens` | Colour roles and themes as data (truecolor, fixed 256-colour tables, monochrome) and colour fitting to the terminal's depth. No rendering library. |
| `am-pets` | The pet port: a `Mascot` has frames per size, mood and tick, drawn in half blocks in token colours. Packs load from data (`LetterPack`). Ships the checker test pack and the `new-cat` pet. |
| `am-tui-kit` | The ratatui side: the resolved `Theme`, the terminal capability probe, pet drawing and stateless widgets (input box, float, tool card, diff, markdown, which-key, toast), plus snapshot helpers for tests. |

An application fills the registries (`Themes`, `Packs`) with its own themes and pets. roselle ships one neutral
theme and the checker pack, so a new application starts with something that renders.

## Use

The crates are taken by git tag:

```toml
[dependencies]
am-tokens = { git = "https://github.com/Allied-Mastercomputer/roselle", tag = "v0.1.3" }
am-tui-kit = { git = "https://github.com/Allied-Mastercomputer/roselle", tag = "v0.1.3" }
```

## Pets from Aseprite

A `LetterPack` is a folder of files: sprites written as palette letters (`<size>_<pose>.txt`), `pack.toml` (the
pet's name, the poses of each mood and the motions; see `am-pets/src/letters.rs`) and, when it comes from an editor,
`export.toml` (the palette and the moods).

To draw a pet in [Aseprite](https://www.aseprite.org), make one file per size with the canvas of its box:

| Size | Canvas (pixels) |
|---|---|
| big | 48×34 |
| medium | 34×24 |
| small | 24×18 |
| tiny | 16×12 |
| mini | 12×4 |
| glyph | 6×2 |

Tag the frames `idle`, `working`, `waiting` and `failed`, set each frame's duration, then export each size into the
pack folder:

```sh
aseprite -b pet-small.aseprite --script-param out=<pack folder> --script tools/aseprite/export-pack.lua
```

The sizes exported into one folder share the palette letters already in `export.toml`. A new pet is its own crate,
`am-pet-<name>`, that depends on `am-pets` only.

## Develop

Run `nix develop` for the toolchain and tools, or use any Rust stable with clippy and rustfmt. The gate is:

```sh
nix flake check
```

It runs rustfmt, clippy (pedantic, `-D warnings`), docs, tests and snapshots, the ast-grep rules, taplo and
cargo-deny, and checks that no crate names an application. New files must be `git add`-ed first, because a flake sees
tracked files only. `UPDATE_SNAPSHOTS=1 cargo test` rewrites the snapshots; read the diff before committing.

## License

MIT OR Apache-2.0, at your option.