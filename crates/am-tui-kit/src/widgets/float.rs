//! Floating boxes: a surface over the content with a rounded edge, a title and a footer of key hints, and the menu
//! that fills one (the `:` command line, the `/` list under the launcher's input).

use super::{border, fill_in, key_hints, put, tint_in, trunc, width};
use crate::theme::Theme;
use ratatui::buffer::Buffer;
use ratatui::layout::{Position, Rect};
use ratatui::style::Modifier;
use ratatui::text::Span;

/// A `w`×`h` rectangle centred in `area` (cut to it).
#[must_use]
pub fn centred(area: Rect, w: u16, h: u16) -> Rect {
    let (w, h) = (w.min(area.width), h.min(area.height));
    Rect { x: area.x + (area.width - w) / 2, y: area.y + (area.height - h) / 2, width: w, height: h }
}

/// A `w`×`h` rectangle with its top-left at `at`, moved left and up as needed to stay inside `area`.
#[must_use]
pub fn at(area: Rect, at: Position, w: u16, h: u16) -> Rect {
    let (w, h) = (w.min(area.width), h.min(area.height));
    let x = at.x.clamp(area.x, area.right() - w);
    let y = at.y.clamp(area.y, area.bottom() - h);
    Rect { x, y, width: w, height: h }
}

/// A float's frame: the title on its top edge, key hints on its last inner row.
#[derive(Debug, Clone, Copy)]
pub struct Float<'a> {
    pub title: Option<&'a str>,
    pub hints: &'a [(&'a str, &'a str)],
}

impl Float<'_> {
    /// Clear `area` to the float surface and draw the frame; the rectangle left for the content.
    pub fn draw(&self, t: &Theme, area: Rect, buf: &mut Buffer) -> Rect {
        fill_in(t, buf, area, t.float_bg);
        if area.width < 4 || area.height < 2 {
            return Rect { width: 0, height: 0, ..area };
        }
        let title = self.title.map(|s| vec![Span::styled(s.to_string(), t.label())]);
        border(t, buf, area, t.input_border, title);
        let mut inner = Rect { x: area.x + 2, y: area.y + 1, width: area.width - 4, height: area.height - 2 };
        if !self.hints.is_empty() && inner.height >= 3 {
            let y = inner.bottom() - 1;
            put(buf, inner.x, y, inner.width, key_hints(t, self.hints, inner.width as usize));
            inner.height -= 2;
        }
        inner
    }
}

/// One menu row: a name (its first `matched` chars are what was typed) and what it does.
#[derive(Debug, Clone, Copy)]
pub struct MenuItem<'a> {
    pub name: &'a str,
    pub about: &'a str,
    pub matched: usize,
}

/// A menu: names in one column, what they do in the next; the selected row on the selection band. It scrolls to keep
/// the selection in view.
#[derive(Debug, Clone, Copy)]
pub struct Menu<'a> {
    pub items: &'a [MenuItem<'a>],
    pub selected: Option<usize>,
}

impl Menu<'_> {
    pub fn draw(&self, t: &Theme, area: Rect, buf: &mut Buffer) {
        let room = area.height as usize;
        if room == 0 || area.width == 0 {
            return;
        }
        let name_w = self.items.iter().map(|i| width(i.name)).max().unwrap_or(0).min(area.width as usize / 2) + 2;
        let sel = self.selected.unwrap_or(0);
        let start = sel.saturating_sub(room - 1).min(self.items.len().saturating_sub(room));
        for (row, (i, item)) in self.items.iter().enumerate().skip(start).take(room).enumerate() {
            let y = area.y + row as u16;
            let name = trunc(item.name, name_w - 2);
            let cut = name.char_indices().nth(item.matched).map_or(name.len(), |(b, _)| b);
            let (typed, rest) = name.split_at(cut);
            let pad = " ".repeat(name_w - width(&name));
            let spans = vec![
                Span::styled(typed.to_string(), t.hue(t.accent).add_modifier(Modifier::BOLD)),
                Span::styled(rest.to_string(), t.body()),
                Span::raw(pad),
                Span::styled(item.about.to_string(), t.label()),
            ];
            put(buf, area.x, y, area.width, spans);
            if self.selected == Some(i) {
                tint_in(buf, Rect { x: area.x, y, width: area.width, height: 1 }, t.selected());
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn floats_stay_inside_the_area() {
        let area = Rect::new(0, 0, 40, 10);
        assert_eq!(centred(area, 20, 4), Rect::new(10, 3, 20, 4));
        assert_eq!(centred(area, 60, 4).width, 40);
        assert_eq!(at(area, Position { x: 30, y: 8 }, 20, 4), Rect::new(20, 6, 20, 4));
    }
}
