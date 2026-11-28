# roselle

Design crates of Allied-Mastercomputer's terminal harnesses: what every harness draws with, and nothing of any one
application.

| Crate | What |
|---|---|
| `am-tokens` | colour roles and themes as data (truecolor, fixed 256 tables, mono) and colour fitting; no rendering library |
| `am-pets` | the pet port (`Mascot`: frames per size, mood and tick, half blocks) and the checker test pack |
| `am-tui-kit` | the ratatui side: the resolved `Theme`, the terminal probe, the pet drawing, stateless widgets (input box, float, tool card, diff, markdown, which-key, toast), snapshot helpers |

An application fills the registries (`Themes`, `Packs`) with its own themes and pets; roselle ships a neutral theme
and the checker pack. A new pet is its own crate (`am-pet-<name>`) that depends on `am-pets` only.

## Develop

`nix develop` for the toolchain and tools (or any Rust stable with clippy and rustfmt), then:

- `nix flake check`: the gate (fmt, clippy pedantic `-D warnings`, doc, tests and snapshots, ast-grep rules, taplo,
  cargo-deny, and a check that no crate names an application).
- Snapshots: `UPDATE_SNAPSHOTS=1 cargo test` rewrites them; read the diff before committing.

## License

MIT OR Apache-2.0, at your option.
