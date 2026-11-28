//! A diff: line numbers, the sign, and added and removed lines on their grounds with the changed words raised; long
//! lines wrap under the text. The caller computes the diff; this draws it.

use super::{flow, line_width};
use crate::theme::Theme;
use ratatui::buffer::Buffer;
use ratatui::layout::Rect;
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use std::ops::Range;

/// What a diff line is.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Change {
    Context,
    Added,
    Removed,
    /// A hunk header or a caption between hunks.
    Hunk,
}

/// One line of a diff.
#[derive(Debug, Clone)]
pub struct DiffLine<'a> {
    pub change: Change,
    pub old: Option<u32>,
    pub new: Option<u32>,
    pub text: &'a str,
    /// Char ranges of `text` that changed.
    pub words: &'a [Range<usize>],
}

/// A diff's data: its lines, whether the numbers show, and the first row in view.
#[derive(Debug, Clone, Copy)]
pub struct Diff<'a> {
    pub lines: &'a [DiffLine<'a>],
    pub numbers: bool,
    pub top: usize,
}

impl Diff<'_> {
    fn number_width(&self) -> usize {
        let most = self.lines.iter().flat_map(|l| [l.old, l.new]).flatten().max().unwrap_or(0);
        most.to_string().len()
    }

    /// Every row at `width` cells.
    #[must_use]
    pub fn rows(&self, t: &Theme, width: u16) -> Vec<Line<'static>> {
        let width = width as usize;
        let nw = self.number_width();
        let num = |n: Option<u32>| n.map_or_else(|| " ".repeat(nw), |n| format!("{n:>nw$}"));
        let mut out = Vec::new();
        for line in self.lines {
            if line.change == Change::Hunk {
                out.extend(flow(&[Span::styled(line.text.to_string(), t.hue(t.section))], width, &[], &[]));
                continue;
            }
            let (sign, ground, raised, text) = match line.change {
                Change::Added => ("+", Some(t.diff_add), t.diff_add_word, t.body()),
                Change::Removed => ("-", Some(t.diff_del), t.diff_del_word, t.body()),
                _ => (" ", None, t.bg0, t.label()),
            };
            let base = ground.map_or(Style::new(), |g| t.surface(g));
            let word_style =
                if t.mono { text.add_modifier(Modifier::UNDERLINED) } else { text.patch(t.surface(raised)) };
            let sign_hue = match line.change {
                Change::Added => t.hue(t.ok),
                Change::Removed => t.hue(t.fail),
                _ => t.caption(),
            };
            let mut gutter = Vec::new();
            if self.numbers {
                gutter.push(Span::styled(format!("{} {} ", num(line.old), num(line.new)), t.caption()));
            }
            let blank = vec![Span::raw(" ".repeat(line_width(&gutter) + 2)).style(base)];
            gutter.push(Span::styled(format!("{sign} "), sign_hue.patch(base)));
            let mut spans: Vec<Span<'static>> = Vec::new();
            for (i, c) in line.text.chars().enumerate() {
                let raised = line.change != Change::Context && line.words.iter().any(|r| r.contains(&i));
                let style = if raised { word_style } else { text.patch(base) };
                spans.push(Span::styled(c.to_string(), style));
            }
            for mut row in flow(&spans, width, &gutter, &blank) {
                if ground.is_some() {
                    let pad = width.saturating_sub(row.width());
                    row.spans.push(Span::styled(" ".repeat(pad), base));
                }
                out.push(row);
            }
        }
        out
    }

    pub fn draw(&self, t: &Theme, area: Rect, buf: &mut Buffer) {
        for (k, row) in self.rows(t, area.width).into_iter().skip(self.top).take(area.height as usize).enumerate() {
            buf.set_line(area.x, area.y + k as u16, &row, area.width);
        }
    }
}
