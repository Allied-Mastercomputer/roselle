//! Snapshots of the widgets: the cells as text, then per row the runs of token roles (`fg/bg`, `b` bold, `i` italic,
//! `u` underlined, `r` reversed, `×n` cells). `UPDATE_SNAPSHOTS=1` rewrites them; read the diff before blessing.

#![allow(clippy::expect_used, reason = "a test helper: a failed read or write fails the test")]
#![allow(clippy::single_range_in_vec_init, reason = "a diff line's changed words: one run each here")]

use am_tui_kit::theme::{Caps, Theme};
use am_tui_kit::widgets::{
    markdown, toasts, Change, Diff, DiffLine, Edge, Float, InputBox, KeyHint, Level, Menu, MenuItem, Toast, ToolCard,
    ToolState, WhichKey,
};
use ratatui::buffer::Buffer;
use ratatui::layout::{Position, Rect};
use ratatui::style::Modifier;
use std::fmt::Write as _;
use std::path::PathBuf;
use unicode_width::UnicodeWidthStr;

fn theme() -> Theme {
    Theme::resolve(&am_tokens::NEUTRAL, &Caps::text())
}

fn dump(t: &Theme, buf: &Buffer) -> String {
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

fn snapshot(name: &str, w: u16, h: u16, draw: impl FnOnce(&Theme, Rect, &mut Buffer)) {
    let t = theme();
    let area = Rect::new(0, 0, w, h);
    let mut buf = Buffer::empty(area);
    draw(&t, area, &mut buf);
    let got = dump(&t, &buf);
    let path = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tests/snapshots/widgets").join(format!("{name}.txt"));
    if std::env::var_os("UPDATE_SNAPSHOTS").is_some() || !path.exists() {
        std::fs::create_dir_all(path.parent().expect("snapshot dir")).expect("create snapshot dir");
        std::fs::write(&path, got).expect("write snapshot");
        return;
    }
    let want = std::fs::read_to_string(&path).expect("read snapshot");
    assert_eq!(got, want, "{name} changed; bless it with UPDATE_SNAPSHOTS=1 after reading the diff");
}

#[test]
fn input_box_framed_with_its_placeholder_and_bare_while_typing() {
    snapshot("input_framed", 40, 3, |t, area, buf| {
        let input = InputBox {
            prompt: "❯",
            text: "",
            cursor: 0,
            placeholder: "Describe a story, or type / for commands…",
            focused: true,
            edge: Edge::Rounded,
            max_lines: 4,
        };
        assert_eq!(input.draw(t, area, buf), Some(Position { x: 4, y: 1 }));
    });
    snapshot("input_bare", 30, 3, |t, area, buf| {
        let text = "把感情线提前到第4章, then keep 宁姚 cold";
        let input = InputBox {
            prompt: "❯",
            text,
            cursor: text.chars().count(),
            placeholder: "",
            focused: true,
            edge: Edge::Bare,
            max_lines: 3,
        };
        assert_eq!(input.height(area.width), 2);
        input.draw(t, area, buf);
    });
}

#[test]
fn float_with_a_command_menu() {
    snapshot("float_menu", 44, 9, |t, area, buf| {
        let inner =
            Float { title: Some("Command"), hints: &[("Tab", "complete"), ("Enter", "run"), ("Esc", "cancel")] }
                .draw(t, area, buf);
        let items = [
            MenuItem { name: "qt", about: "cycle zh / zh+qt / qt", matched: 1 },
            MenuItem { name: "qa", about: "quit (asks while jobs run)", matched: 1 },
            MenuItem { name: "queue", about: "open the queue view", matched: 1 },
        ];
        Menu { items: &items, selected: Some(1) }.draw(t, inner, buf);
    });
}

#[test]
fn tool_cards_in_each_state() {
    snapshot("tool_cards", 50, 9, |t, area, buf| {
        let out = ["人物/宁姚.md: 42 lines", "knows: the wall, the army", "not yet: his name"];
        let cards = [
            ToolCard {
                state: ToolState::Done,
                name: "read",
                detail: "人物/宁姚.md",
                elapsed: Some("4ms"),
                output: &out,
                max_output: 2,
                selected: false,
            },
            ToolCard {
                state: ToolState::Running { frame: "⠙" },
                name: "check",
                detail: "voice · continuity",
                elapsed: Some("11s"),
                output: &[],
                max_output: 2,
                selected: true,
            },
            ToolCard {
                state: ToolState::Failed,
                name: "write",
                detail: "正文/023.md",
                elapsed: None,
                output: &["permission denied"],
                max_output: 2,
                selected: false,
            },
            ToolCard {
                state: ToolState::Asking,
                name: "commit",
                detail: "2 files",
                elapsed: None,
                output: &[],
                max_output: 2,
                selected: false,
            },
        ];
        let mut y = area.y;
        for card in cards {
            card.draw(t, Rect { y, height: area.bottom() - y, ..area }, buf);
            y += card.height();
        }
    });
}

#[test]
fn diff_with_numbers_word_marks_and_a_wrapped_line() {
    snapshot("diff", 40, 7, |t, area, buf| {
        let lines = [
            DiffLine { change: Change::Hunk, old: None, new: None, text: "@@ 6–7 @@", words: &[] },
            DiffLine {
                change: Change::Context,
                old: Some(5),
                new: Some(5),
                text: "宁姚走过来，站在他身边。",
                words: &[],
            },
            DiffLine {
                change: Change::Removed, old: Some(6), new: None, text: "“你在想什么？”", words: &[1..6]
            },
            DiffLine {
                change: Change::Added,
                old: None,
                new: Some(6),
                text: "她没有看他：“想什么。”他没有回答，只是看着城外。",
                words: &[0..6],
            },
            DiffLine { change: Change::Context, old: Some(7), new: Some(7), text: "", words: &[] },
        ];
        Diff { lines: &lines, numbers: true, top: 0 }.draw(t, area, buf);
    });
}

#[test]
fn markdown_blocks_and_inline_marks() {
    let src = "# Plan for 024\n\nKeep **宁姚** cold; she learns his *name* in `025` ([thread](x)).\n\n- the siege\n- the letter, which\n  waits a chapter\n\n> 取舍 noted\n\n```\nnyx run 024\n```\n---";
    snapshot("markdown", 32, 16, |t, area, buf| {
        for (y, line) in (area.y..area.bottom()).zip(markdown(t, src, area.width)) {
            buf.set_line(area.x, y, &line, area.width);
        }
    });
}

#[test]
fn which_key_in_columns_at_the_bottom() {
    snapshot("which_key", 60, 6, |t, area, buf| {
        let keys = [
            KeyHint { key: "a", label: "ask the agent", group: false },
            KeyHint { key: "f", label: "find", group: false },
            KeyHint { key: "z", label: "zen", group: false },
            KeyHint { key: "[", label: "state column", group: false },
            KeyHint { key: "]", label: "context column", group: false },
            KeyHint { key: "g", label: "git", group: true },
        ];
        WhichKey { prefix: "Space", keys: &keys }.draw(t, area, buf);
    });
}

#[test]
fn toasts_stack_in_the_corner() {
    snapshot("toasts", 60, 8, |t, area, buf| {
        let list = [
            Toast { level: Level::Done, text: "Saved 正文/022.md", hint: None },
            Toast {
                level: Level::Warn,
                text: "Budget at 80% of the day's limit; the next run may stop early.",
                hint: Some(("b", "budget")),
            },
        ];
        toasts(t, area, buf, &list);
    });
}
