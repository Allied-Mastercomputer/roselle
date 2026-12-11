//! Toasts: short notices stacked in the top-right corner, each on the float surface with a bar in its level's hue.

use super::{fill_in, flow, put};
use crate::theme::Theme;
use ratatui::buffer::Buffer;
use ratatui::layout::Rect;
use ratatui::text::Span;

/// How loud a toast is.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Level {
    Info,
    Done,
    Warn,
    Fail,
}

/// A toast's data: its level, its text (three lines at most) and a key that acts on it.
#[derive(Debug, Clone, Copy)]
pub struct Toast<'a> {
    pub level: Level,
    pub text: &'a str,
    pub hint: Option<(&'a str, &'a str)>,
}

/// The widest a toast gets.
pub const TOAST_WIDTH: u16 = 48;

impl Toast<'_> {
    fn lines(&self, t: &Theme, w: u16) -> Vec<ratatui::text::Line<'static>> {
        let (icon, hue) = match self.level {
            Level::Info => (t.glyph(t.glyphs.dot), t.info),
            Level::Done => (t.glyph(t.glyphs.status_done), t.ok),
            Level::Warn => (t.glyph(t.glyphs.status_warning), t.warn),
            Level::Fail => (t.glyph(t.glyphs.status_failed), t.fail),
        };
        let first = vec![Span::styled(format!("{icon} "), t.hue(hue))];
        let rest = vec![Span::raw("  ")];
        let mut lines = flow(&[Span::styled(self.text.to_string(), t.body())], w as usize, &first, &rest);
        lines.truncate(3);
        if let Some((key, word)) = self.hint {
            let mut spans = rest.clone();
            spans.extend(super::key_hints(t, &[(key, word)], w as usize));
            lines.push(spans.into());
        }
        lines
    }

    /// Draw at the top-right of `area`; the rectangle it took.
    pub fn draw(&self, t: &Theme, area: Rect, buf: &mut Buffer) -> Rect {
        let w = TOAST_WIDTH.min(area.width.saturating_sub(1));
        if w < 8 {
            return Rect { width: 0, height: 0, ..area };
        }
        let lines = self.lines(t, w - 3);
        let h = (lines.len() as u16).min(area.height);
        let rect = Rect { x: area.right() - w - 1, y: area.y, width: w, height: h };
        fill_in(t, buf, rect, t.float_bg);
        let hue = match self.level {
            Level::Info => t.info,
            Level::Done => t.ok,
            Level::Warn => t.warn,
            Level::Fail => t.fail,
        };
        for (k, line) in lines.into_iter().take(h as usize).enumerate() {
            let y = rect.y + k as u16;
            put(buf, rect.x, y, 1, vec![Span::styled(t.glyph(t.glyphs.caret), t.hue(hue))]);
            put(buf, rect.x + 2, y, w - 3, line.spans);
        }
        rect
    }
}

/// Toasts from the top-right of `area` downwards, a row apart, as many as fit.
pub fn toasts(t: &Theme, area: Rect, buf: &mut Buffer, list: &[Toast<'_>]) {
    let mut y = area.y;
    for toast in list {
        if y >= area.bottom() {
            return;
        }
        let rest = Rect { y, height: area.bottom() - y, ..area };
        let took = toast.draw(t, rest, buf);
        y = took.bottom() + 1;
    }
}
