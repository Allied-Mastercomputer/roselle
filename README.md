# roselle

Design crates of Allied-Mastercomputer's terminal harnesses: what every harness draws with, and nothing of any one
application.

| Crate | What |
|---|---|
| `am-tokens` | colour roles and themes as data (truecolor, fixed 256 tables, mono) and colour fitting; no rendering library |
| `am-pets` | the pet port (`Mascot`: frames per size, mood and tick, half blocks), packs drawn from data (`LetterPack`) and the checker test pack |
| `am-tui-kit` | the ratatui side: the resolved `Theme`, the terminal probe, the pet drawing, stateless widgets (input box, float, tool card, diff, markdown, which-key, toast), snapshot helpers |

An application fills the registries (`Themes`, `Packs`) with its own themes and pets; roselle ships a neutral theme
and the checker pack. A new pet is its own crate (`am-pet-<name>`) that depends on `am-pets` only.

## Pets from Aseprite

A `LetterPack` is a folder of files: sprites of palette letters (`<size>_<pose>.txt`), `pack.toml` (the name, the
poses of each mood, the motions; see `am-pets/src/letters.rs`) and, from an editor, `export.toml` (the palette and
the moods). To draw a pet in Aseprite, make one file per size with the canvas of its box (big 48x34, medium 34x24,
small 24x18, tiny 16x12, mini 12x4, glyph 6x2 pixels), tag the frames `idle`, `working`, `waiting`, `failed` and
set each frame's duration, then export each size into the pack folder:

    aseprite -b pet-small.aseprite --script-param out=<pack folder> --script tools/aseprite/export-pack.lua

The sizes exported into one folder share the palette letters already in `export.toml`.

## Develop

`nix develop` for the toolchain and tools (or any Rust stable with clippy and rustfmt), then:

- `nix flake check`: the gate (fmt, clippy pedantic `-D warnings`, doc, tests and snapshots, ast-grep rules, taplo,
  cargo-deny, and a check that no crate names an application).
- Snapshots: `UPDATE_SNAPSHOTS=1 cargo test` rewrites them; read the diff before committing.

## License

MIT OR Apache-2.0, at your option.
