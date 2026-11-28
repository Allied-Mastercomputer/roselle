//! The input box: a prompt, the typed text with its cursor, a placeholder while empty. Framed (a rounded box: the
//! launcher, floats) or bare (between the studio's rules); it grows with the text up to its line limit.

use super::{border, put, width};
use crate::theme::Theme;
use ratatui::buffer::Buffer;
use ratatui::layout::{Position, Rect};
use ratatui::style::Modifier;
use ratatui::text::Span;
use unicode_width::UnicodeWidthChar;

/// The edge around an input box.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Edge {
    /// A rounded box with a column of padding inside.
    Rounded,
    /// Nothing: the caller draws the rules around it.
    Bare,
}

/// An input box's data.
#[derive(Debug, Clone, Copy)]
pub struct InputBox<'a> {
    pub prompt: &'a str,
    pub text: &'a str,
    /// The cursor as a char index into `text`.
    pub cursor: usize,
    pub placeholder: &'a str,
    pub focused: bool,
    pub edge: Edge,
    pub max_lines: u16,
}

/// Rows of `text` at `w` cells as char ranges; a newline ends a row.
fn rows(text: &str, w: usize) -> Vec<(usize, usize)> {
    let mut out = Vec::new();
    let (mut start, mut used) = (0, 0);
    let mut n = 0;
    for (i, c) in text.chars().enumerate() {
        n = i + 1;
        if c == '\n' {
            out.push((start, i));
            start = i + 1;
            used = 0;
            continue;
        }
        let cw = c.width().unwrap_or(0);
        if used + cw > w && i > start {
            out.push((start, i));
            start = i;
            used = 0;
        }
        used += cw;
    }
    out.push((start, n));
    out
}

impl InputBox<'_> {
    fn chrome(&self) -> (u16, u16) {
        match self.edge {
            Edge::Rounded => (4, 2),
            Edge::Bare => (0, 0),
        }
    }

    fn lead(&self) -> usize {
        width(self.prompt) + 1
    }

    fn text_width(&self, area_width: u16) -> usize {
        (area_width.saturating_sub(self.chrome().0) as usize).saturating_sub(self.lead()).max(1)
    }

    /// The rows the box takes at `area_width`.
    #[must_use]
    pub fn height(&self, area_width: u16) -> u16 {
        let n = rows(self.text, self.text_width(area_width)).len() as u16;
        n.clamp(1, self.max_lines.max(1)) + self.chrome().1
    }

    /// Draw the box; the cursor's cell while focused (for the terminal cursor, which input methods follow).
    pub fn draw(&self, t: &Theme, area: Rect, buf: &mut Buffer) -> Option<Position> {
        let (cw, ch) = self.chrome();
        if area.width <= cw + self.lead() as u16 || area.height <= ch {
            return None;
        }
        let inner = match self.edge {
            Edge::Rounded => {
                border(t, buf, area, if self.focused { t.accent } else { t.input_border }, None);
                Rect { x: area.x + 2, y: area.y + 1, width: area.width - 4, height: area.height - 2 }
            }
            Edge::Bare => area,
        };
        let w = self.text_width(area.width);
        let chars: Vec<char> = self.text.chars().collect();
        let rows = rows(self.text, w);
        let cursor = self.cursor.min(chars.len());
        let cur_row = rows.iter().rposition(|r| r.0 <= cursor).unwrap_or(0);
        let visible = (inner.height as usize).min(rows.len()).max(1);
        let top = (cur_row + 1).saturating_sub(visible);
        let lead = self.lead();
        let prompt_style = if self.focused { t.hue(t.accent) } else { t.caption() };
        for (k, &(s, e)) in rows.iter().enumerate().skip(top).take(visible) {
            let y = inner.y + (k - top) as u16;
            let head = if k == 0 {
                Span::styled(format!("{} ", self.prompt), prompt_style)
            } else {
                Span::raw(" ".repeat(lead))
            };
            let body: String = chars[s..e].iter().collect();
            put(buf, inner.x, y, inner.width, vec![head, Span::styled(body, t.body())]);
        }
        if chars.is_empty() {
            let x = inner.x + lead as u16;
            put(
                buf,
                x,
                inner.y,
                inner.width.saturating_sub(lead as u16),
                vec![Span::styled(self.placeholder.to_string(), t.caption())],
            );
        }
        if !self.focused || cur_row < top {
            return None;
        }
        let (s, _) = rows[cur_row];
        let before: String = chars[s..cursor].iter().collect();
        let x = (inner.x + (lead + width(&before)) as u16).min(inner.right().saturating_sub(1));
        let y = inner.y + (cur_row - top) as u16;
        let at = Position { x, y };
        if buf.area.contains(at) {
            buf[(x, y)].modifier.insert(Modifier::REVERSED);
        }
        Some(at)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rows_break_at_the_width_and_at_newlines() {
        assert_eq!(rows("abcdef", 4), [(0, 4), (4, 6)]);
        assert_eq!(rows("ab\ncd", 4), [(0, 2), (3, 5)]);
        assert_eq!(rows("", 4), [(0, 0)]);
        assert_eq!(rows("ab\n", 4), [(0, 2), (3, 3)]);
        assert_eq!(rows("宁姚走过来", 4), [(0, 2), (2, 4), (4, 5)]);
    }

    #[test]
    fn the_box_grows_up_to_its_limit() {
        let mut b = InputBox {
            prompt: "❯",
            text: "",
            cursor: 0,
            placeholder: "",
            focused: true,
            edge: Edge::Rounded,
            max_lines: 3,
        };
        assert_eq!(b.height(20), 3);
        b.text = "a long instruction that wraps over many rows";
        assert_eq!(b.height(20), 5);
        b.edge = Edge::Bare;
        assert_eq!(b.height(200), 1);
    }
}
