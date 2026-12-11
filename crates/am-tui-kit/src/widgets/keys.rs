//! The which-key panel: after a prefix key, what each next key does, in columns along the bottom of the area.

use super::{fill_in, put, width};
use crate::theme::Theme;
use ratatui::buffer::Buffer;
use ratatui::layout::Rect;
use ratatui::style::Style;
use ratatui::text::Span;

/// One next key: the key, what it does, and whether it opens more keys.
#[derive(Debug, Clone, Copy)]
pub struct KeyHint<'a> {
    pub key: &'a str,
    pub label: &'a str,
    pub group: bool,
}

/// A which-key panel's data: the keys pressed so far and the keys that may follow.
#[derive(Debug, Clone, Copy)]
pub struct WhichKey<'a> {
    pub prefix: &'a str,
    pub keys: &'a [KeyHint<'a>],
}

impl WhichKey<'_> {
    /// (columns, rows, key width, column width) at `area_width`.
    fn layout(&self, area_width: u16) -> (usize, usize, usize, usize) {
        let key_w = self.keys.iter().map(|k| width(k.key)).max().unwrap_or(0);
        let label_w = self.keys.iter().map(|k| width(k.label) + usize::from(k.group)).max().unwrap_or(0);
        let room = (area_width as usize).saturating_sub(2).max(1);
        let col_w = (key_w + 2 + label_w + 3).min(room);
        let cols = (room / col_w.max(1)).max(1);
        let rows = self.keys.len().div_ceil(cols).max(1);
        (cols, rows, key_w, col_w)
    }

    /// The rows the panel takes at `area_width` (the title rule and the keys).
    #[must_use]
    pub fn height(&self, area_width: u16) -> u16 {
        self.layout(area_width).1 as u16 + 1
    }

    /// Draw along the bottom of `area`, full width.
    pub fn draw(&self, t: &Theme, area: Rect, buf: &mut Buffer) {
        let h = self.height(area.width).min(area.height);
        if h == 0 {
            return;
        }
        let rect = Rect { y: area.bottom() - h, height: h, ..area };
        fill_in(t, buf, rect, t.float_bg);
        let title = format!(" {} ", self.prefix);
        let rule_w = (rect.width as usize).saturating_sub(width(&title) + 1);
        let rule = if t.mono { t.caption() } else { Style::new().fg(t.rule_hi) };
        put(
            buf,
            rect.x,
            rect.y,
            rect.width,
            vec![
                Span::styled(t.glyph(t.glyphs.rule), rule),
                Span::styled(title, t.hue(t.accent)),
                Span::styled(t.glyph(t.glyphs.rule).repeat(rule_w), rule),
            ],
        );
        let (cols, rows, key_w, col_w) = self.layout(area.width);
        for (n, k) in self.keys.iter().enumerate() {
            let (col, row) = (n / rows, n % rows);
            if col >= cols || row + 1 >= h as usize {
                continue;
            }
            let x = rect.x + 2 + (col * col_w) as u16;
            let y = rect.y + 1 + row as u16;
            let key = format!("{}{}  ", k.key, " ".repeat(key_w - width(k.key)));
            let label = if k.group {
                Span::styled(format!("+{}", k.label), t.hue(t.section))
            } else {
                Span::styled(k.label.to_string(), t.body())
            };
            put(buf, x, y, col_w.saturating_sub(1) as u16, vec![Span::styled(key, t.title()), label]);
        }
    }
}
