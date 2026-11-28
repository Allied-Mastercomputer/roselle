//! Snapshot text of a drawn buffer, for tests in any crate that draws with the kit: the cells as text, then per row
//! the runs of token roles (`fg/bg`, `b` bold, `i` italic, `u` underlined, `r` reversed, `×n` cells), so a
//! snapshot holds roles, never hex.

use crate::theme::Theme;
use ratatui::buffer::Buffer;
use ratatui::style::Modifier;
use std::fmt::Write as _;
use std::path::Path;
use unicode_width::UnicodeWidthStr;

/// `buf` as snapshot text, its colours named by `t`'s roles.
#[must_use]
pub fn dump(t: &Theme, buf: &Buffer) -> String {
    let mut out = String::new();
    for y in 0..buf.area.height {
        let mut skip = 0;
        let mut line = String::new();
        for x in 0..buf.area.width {
            if skip > 0 {
                skip -= 1;
                continue;
            }
            let sym = buf[(x, y)].symbol();
            line.push_str(sym);
            skip = sym.width().saturating_sub(1);
        }
        out.push_str(line.trim_end());
        out.push('\n');
    }
    out.push_str("--\n");
    for y in 0..buf.area.height {
        let mut runs: Vec<(String, usize)> = Vec::new();
        let mut skip = 0;
        for x in 0..buf.area.width {
            if skip > 0 {
                skip -= 1;
                continue;
            }
            let cell = &buf[(x, y)];
            let cells = cell.symbol().width().max(1);
            skip = cells - 1;
            let blank = cell.symbol().trim().is_empty();
            let fg = if blank { "_" } else { t.name_of(cell.fg) };
            let mut key = format!("{fg}/{}", t.name_of(cell.bg));
            for (m, c) in
                [(Modifier::BOLD, 'b'), (Modifier::ITALIC, 'i'), (Modifier::UNDERLINED, 'u'), (Modifier::REVERSED, 'r')]
            {
                if cell.modifier.contains(m) && (!blank || m == Modifier::REVERSED) {
                    key.push(c);
                }
            }
            match runs.last_mut() {
                Some(run) if run.0 == key => run.1 += cells,
                _ => runs.push((key, cells)),
            }
        }
        let row: Vec<String> = runs.iter().map(|(k, n)| format!("{k}×{n}")).collect();
        let _ = writeln!(out, "{y:>2} {}", row.join(" "));
    }
    out
}

/// Compare `got` with the snapshot file at `path`. `UPDATE_SNAPSHOTS=1`, or a missing file, writes it instead.
///
/// # Panics
/// The snapshot differs, or the file cannot be read or written: the test fails.
#[allow(clippy::expect_used, reason = "a test helper: a failed read or write fails the test")]
pub fn check(path: &Path, got: &str) {
    if std::env::var_os("UPDATE_SNAPSHOTS").is_some() || !path.exists() {
        std::fs::create_dir_all(path.parent().expect("snapshot dir")).expect("create snapshot dir");
        std::fs::write(path, got).expect("write snapshot");
        return;
    }
    let want = std::fs::read_to_string(path).expect("read snapshot");
    let name = path.file_stem().map_or_default(|s| s.to_string_lossy());
    assert_eq!(got, want, "{name} changed; bless it with UPDATE_SNAPSHOTS=1 after reading the diff");
}
