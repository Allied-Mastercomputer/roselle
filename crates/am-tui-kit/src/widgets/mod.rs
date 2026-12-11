//! The design kit: every screen is built from these few pieces so
//! spacing, alignment and focus read the same everywhere.
//!
//! - **Surface**: a filled rectangle (`bg0` main, `bg1` side and secondary, `bg2` selected or typed into).
//! - **Section**: a title, a `t3` count, a hairline to the region's edge; the focused section's title turns
//!   `accent` with a `▌` in the margin. That is the whole focus indicator.
//! - **Card**: a `bg1` block with a 1-column bar in its state colour, 2-3 lines, a key hint at the right.
//! - **Hint**: key in `t1` bold, word in `t3`; whole hints drop from the end, never cut mid-word.
//! - **Field**: a label column (`t3`) and a value (`t1`); **Bar**: `━━━━────` in a hue on the `rule` track.
//!
//! Text is cut with an ellipsis (`…`), never clipped; numbers are right-aligned in fixed columns.
#![allow(
    clippy::cast_possible_truncation,
    clippy::cast_sign_loss,
    clippy::cast_precision_loss,
    clippy::many_single_char_names,
    reason = "terminal geometry: small, bounded values"
)]

use crate::theme::{theme, Theme};
use ratatui::buffer::Buffer;
use ratatui::layout::Rect;
use ratatui::style::{Color, Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::Frame;
use unicode_width::{UnicodeWidthChar, UnicodeWidthStr};

mod diff;
mod float;
mod flow;
mod input;
mod keys;
mod markdown;
mod toast;
mod tool;

pub use diff::{Change, Diff, DiffLine};
pub use float::{at, centred, Float, Menu, MenuItem};
pub use flow::flow;
pub use input::{Edge, InputBox};
pub use keys::{KeyHint, WhichKey};
pub use markdown::markdown;
pub use toast::{toasts, Level, Toast, TOAST_WIDTH};
pub use tool::{ToolCard, ToolState};

/// The theme in use.
#[must_use]
pub fn th() -> &'static Theme {
    theme()
}

// ---- the spacing grid ----------------------------------------------------------------------------------------

/// The outer margin: 2 columns, 1 below 80.
#[must_use]
pub fn margin(width: u16) -> u16 {
    if width >= 80 {
        2
    } else {
        1
    }
}

/// Padding inside a region: 2 at 100 columns and up, else 1.
#[must_use]
pub fn pad(width: u16) -> u16 {
    if width >= 100 {
        2
    } else {
        1
    }
}

/// Blank rows between sections: 1 at 30 rows and up, else 0.
#[must_use]
pub fn gap(height: u16) -> u16 {
    u16::from(height >= 30)
}

/// `area` without `x` columns on both sides.
#[must_use]
pub fn inset(area: Rect, x: u16) -> Rect {
    let x = x.min(area.width / 2);
    Rect { x: area.x + x, width: area.width - 2 * x, ..area }
}

/// Cut `area` into rows from the top, each cut to what is left.
#[must_use]
pub fn rows(area: Rect, heights: &[u16]) -> Vec<Rect> {
    let mut y = area.y;
    let end = area.y + area.height;
    heights
        .iter()
        .map(|h| {
            let h = (*h).min(end - y);
            let r = Rect { y, height: h, ..area };
            y += h;
            r
        })
        .collect()
}

/// Cut `area` into columns from the left, each cut to what is left.
#[must_use]
pub fn cols(area: Rect, widths: &[u16]) -> Vec<Rect> {
    let mut x = area.x;
    let end = area.x + area.width;
    widths
        .iter()
        .map(|w| {
            let w = (*w).min(end - x);
            let r = Rect { x, width: w, ..area };
            x += w;
            r
        })
        .collect()
}

// ---- text ----------------------------------------------------------------------------------------------------

/// Display width (CJK counts two).
#[must_use]
pub fn width(s: &str) -> usize {
    UnicodeWidthStr::width(s)
}

/// `s` in at most `max` cells: cut with the theme's ellipsis (`…`, or `...` without Unicode) when longer.
#[must_use]
pub fn trunc(s: &str, max: usize) -> String {
    if width(s) <= max {
        return s.to_string();
    }
    let t = th();
    let dots = t.glyph(t.glyphs.ellipsis);
    if max < width(dots) {
        return dots.chars().take(max).collect();
    }
    let room = max - width(dots);
    let mut out = String::new();
    let mut w = 0;
    for c in s.chars() {
        let cw = c.width().unwrap_or(0);
        if w + cw > room {
            break;
        }
        out.push(c);
        w += cw;
    }
    out.push_str(dots);
    out
}

/// `s` cut to `w` cells and padded on the right (left-aligned column).
#[must_use]
pub fn left(s: &str, w: usize) -> String {
    let t = trunc(s, w);
    let n = width(&t);
    format!("{t}{}", " ".repeat(w.saturating_sub(n)))
}

/// `s` cut to `w` cells and padded on the left (right-aligned column: numbers).
#[must_use]
pub fn right(s: &str, w: usize) -> String {
    let t = trunc(s, w);
    let n = width(&t);
    format!("{}{t}", " ".repeat(w.saturating_sub(n)))
}

/// The width of a line of spans.
#[must_use]
pub fn line_width(spans: &[Span<'_>]) -> usize {
    spans.iter().map(|s| width(&s.content)).sum()
}

/// Spans cut to `max` cells (the last kept span ends with `…`).
#[must_use]
pub fn trunc_spans(spans: Vec<Span<'static>>, max: usize) -> Vec<Span<'static>> {
    if line_width(&spans) <= max {
        return spans;
    }
    let mut out = Vec::new();
    let mut left = max;
    for s in spans {
        let w = width(&s.content);
        if w < left {
            left -= w;
            out.push(s);
            continue;
        }
        let style = s.style;
        out.push(Span::styled(trunc(&s.content, left), style));
        break;
    }
    out
}

/// Word-wrap to `w` cells (a word longer than the width is cut into pieces).
#[must_use]
pub fn wrap(s: &str, w: usize) -> Vec<String> {
    wrap_words(s, w)
}

/// Word-wrap a line to at most `width` cells (CJK counts two); a word longer than the width is cut.
#[must_use]
pub fn wrap_words(line: &str, width: usize) -> Vec<String> {
    let width = width.max(1);
    let cells = |s: &str| s.chars().map(|c| if is_wide(c) { 2 } else { 1 }).sum::<usize>();
    let mut out = Vec::new();
    let mut cur = String::new();
    for word in line.split(' ') {
        let sep = usize::from(!cur.is_empty());
        if cells(&cur) + sep + cells(word) <= width {
            if sep == 1 {
                cur.push(' ');
            }
            cur.push_str(word);
            continue;
        }
        if !cur.is_empty() {
            out.push(std::mem::take(&mut cur));
        }
        let mut pieces = wrap_cells(word, width);
        cur = pieces.pop().unwrap_or_default();
        out.extend(pieces);
    }
    out.push(cur);
    out
}

/// Cut a line into pieces at most `width` cells wide (CJK counts two).
#[must_use]
pub fn wrap_cells(line: &str, width: usize) -> Vec<String> {
    let width = width.max(1);
    let mut out = Vec::new();
    let (mut cur, mut w) = (String::new(), 0usize);
    for c in line.chars() {
        let cw = if is_wide(c) { 2 } else { 1 };
        if w + cw > width && !cur.is_empty() {
            out.push(std::mem::take(&mut cur));
            w = 0;
        }
        cur.push(c);
        w += cw;
    }
    out.push(cur);
    out
}

/// Whether `c` takes two terminal cells (CJK, Hangul, full-width forms).
#[must_use]
pub fn is_wide(c: char) -> bool {
    matches!(c as u32, 0x1100..=0x115F | 0x2E80..=0x303E | 0x3041..=0x33FF | 0x3400..=0x4DBF | 0x4E00..=0x9FFF | 0xAC00..=0xD7A3 | 0xF900..=0xFAFF | 0xFF00..=0xFF60 | 0xFFE0..=0xFFE6)
}

/// Write spans into the buffer at (x, y), never past `max` cells (cut with `…`).
pub fn put(buf: &mut Buffer, x: u16, y: u16, max: u16, spans: Vec<Span<'static>>) {
    if max == 0 || !buf.area.contains(ratatui::layout::Position { x, y }) {
        return;
    }
    let line = Line::from(trunc_spans(spans, max as usize));
    buf.set_line(x, y, &line, max);
}

/// Write spans right-aligned so they end at `x_end` (exclusive); returns where they start.
pub fn put_right(buf: &mut Buffer, x_end: u16, y: u16, max: u16, spans: Vec<Span<'static>>) -> u16 {
    let spans = trunc_spans(spans, max as usize);
    let w = line_width(&spans) as u16;
    let x = x_end.saturating_sub(w);
    put(buf, x, y, w, spans);
    x
}

// ---- surfaces --------------------------------------------------------------------------------------------------

/// Fill `area` with a surface colour (nothing in mono or on the terminal's own ground).
pub fn fill(f: &mut Frame<'_>, area: Rect, bg: Color) {
    fill_in(th(), f.buffer_mut(), area, bg);
}

/// Fill `area` of `buf` with a surface colour of `t`.
pub fn fill_in(t: &Theme, buf: &mut Buffer, area: Rect, bg: Color) {
    let area = area.intersection(buf.area);
    let style = t.surface(bg);
    for y in area.top()..area.bottom() {
        for x in area.left()..area.right() {
            let cell = &mut buf[(x, y)];
            cell.reset();
            cell.set_style(style);
        }
    }
}

/// Lay a background on cells already drawn (a selection band keeps the text).
pub fn tint(f: &mut Frame<'_>, area: Rect, style: Style) {
    tint_in(f.buffer_mut(), area, style);
}

/// [`tint`] on a buffer.
pub fn tint_in(buf: &mut Buffer, area: Rect, style: Style) {
    let area = area.intersection(buf.area);
    for y in area.top()..area.bottom() {
        for x in area.left()..area.right() {
            let cell = &mut buf[(x, y)];
            if let Some(bg) = style.bg {
                cell.set_bg(bg);
            }
            cell.modifier.insert(style.add_modifier);
        }
    }
}

// ---- section headers --------------------------------------------------------------------------------------------

/// A section header on `row` (one line): `Title count ─────` to the row's end; `right` sits before the rule's end
/// (a caption such as "most urgent first"). Focused: the title in `accent` and a `▌` two columns left of the row
/// (in the outer margin).
pub fn section(f: &mut Frame<'_>, row: Rect, title: &str, count: Option<&str>, focused: bool, right: Option<&str>) {
    if row.height == 0 || row.width == 0 {
        return;
    }
    let t = th();
    let row = Rect { height: 1, ..row };
    let title_style = if focused { t.hue(t.accent).add_modifier(Modifier::BOLD) } else { t.title() };
    let mut spans = vec![Span::styled(title.to_string(), title_style)];
    if let Some(c) = count.filter(|c| !c.is_empty()) {
        spans.push(Span::styled(format!(" {c}"), t.caption()));
    }
    spans.push(Span::raw(" "));
    let used = line_width(&spans);
    let tail = right.map_or(0, |r| width(r) + 2);
    let rule_w = (row.width as usize).saturating_sub(used + tail);
    let rule_style = if t.mono { t.caption() } else { Style::new().fg(t.rule) };
    spans.push(Span::styled(t.glyph(t.glyphs.rule).repeat(rule_w), rule_style));
    if let Some(r) = right {
        spans.push(Span::styled(format!("  {r}"), t.caption()));
    }
    let buf = f.buffer_mut();
    put(buf, row.x, row.y, row.width, spans);
    if focused && row.x >= 1 {
        let x = row.x.saturating_sub(2);
        put(buf, x, row.y, 1, vec![Span::styled(t.glyph(t.glyphs.caret), t.hue(t.accent))]);
    }
}

// ---- cards -------------------------------------------------------------------------------------------------------

/// A card: up to three lines (title with its icon, body, caption) on `bg1`, a bar in `hue` at its left edge; the
/// selected card is raised to `bg2` and its bar turns `accent`.
pub struct Card {
    pub icon: &'static str,
    pub hue: Color,
    pub title: String,
    pub body: Option<String>,
    pub note: Option<String>,
    /// the key that acts on it ("a answer"), right-aligned on the first line
    pub key: Option<(String, String)>,
    pub selected: bool,
}

impl Card {
    /// The rows the card takes at most.
    #[must_use]
    pub fn height(&self) -> u16 {
        1 + u16::from(self.body.is_some()) + u16::from(self.note.is_some())
    }

    pub fn draw(&self, f: &mut Frame<'_>, area: Rect) {
        let t = th();
        let h = self.height().min(area.height);
        if h == 0 || area.width < 6 {
            return;
        }
        let rect = Rect { height: h, ..area };
        fill(f, rect, if self.selected { t.bg2 } else { t.bg1 });
        let bar = if self.selected { t.accent } else { self.hue };
        let x = rect.x + 2;
        let inner = rect.width.saturating_sub(3);
        let buf = f.buffer_mut();
        for y in rect.top()..rect.bottom() {
            put(buf, rect.x, y, 1, vec![Span::styled(t.glyph(t.glyphs.caret), t.hue(bar))]);
        }
        // first line: icon + title, key hint at the right
        let key_spans = self.key.as_ref().map_or_default(|(k, w)| hint(k, w));
        let key_w = line_width(&key_spans) as u16;
        let title_room = if key_w > 0 && inner > key_w + 12 { inner - key_w - 2 } else { inner };
        let mut title_style = t.title();
        if self.selected && !t.mono {
            title_style = title_style.fg(t.t1);
        }
        put(
            buf,
            x,
            rect.y,
            title_room,
            vec![
                Span::styled(format!("{} ", self.icon), t.hue(self.hue)),
                Span::styled(self.title.clone(), title_style),
            ],
        );
        if title_room < inner {
            put_right(buf, x + inner, rect.y, key_w, key_spans);
        }
        let mut y = rect.y + 1;
        for (text, style) in [(self.body.as_ref(), t.body()), (self.note.as_ref(), t.caption())] {
            let Some(text) = text else { continue };
            if y >= rect.bottom() {
                break;
            }
            put(buf, x + 2, y, inner.saturating_sub(2), vec![Span::styled(text.clone(), style)]);
            y += 1;
        }
    }
}

// ---- hints, fields, bars, strips -------------------------------------------------------------------------------

/// One key hint: the key in `t1` bold, its word in `t3`.
#[must_use]
pub fn hint(key: &str, word: &str) -> Vec<Span<'static>> {
    key_hint(th(), key, word)
}

/// [`hint`] in theme `t`.
#[must_use]
pub fn key_hint(t: &Theme, key: &str, word: &str) -> Vec<Span<'static>> {
    let mut out = vec![Span::styled(key.to_string(), t.title())];
    if !word.is_empty() {
        out.push(Span::styled(format!(" {word}"), t.caption()));
    }
    out
}

/// Hints joined by two spaces in at most `max` cells: whole hints drop from the end (the last one, `? keys`, is
/// kept while anything fits).
#[must_use]
pub fn hints(list: &[(&str, &str)], max: usize) -> Vec<Span<'static>> {
    key_hints(th(), list, max)
}

/// [`hints`] in theme `t`.
#[must_use]
pub fn key_hints(t: &Theme, list: &[(&str, &str)], max: usize) -> Vec<Span<'static>> {
    let pieces: Vec<Vec<Span<'static>>> = list.iter().map(|(k, w)| key_hint(t, k, w)).collect();
    let widths: Vec<usize> = pieces.iter().map(|p| line_width(p)).collect();
    let total = |idx: &[usize]| idx.iter().map(|i| widths[*i]).sum::<usize>() + 2 * idx.len().saturating_sub(1);
    let mut keep: Vec<usize> = (0..pieces.len()).collect();
    while total(&keep) > max && keep.len() > 1 {
        // drop the last but one (the trailing "? keys" stays)
        let at = keep.len() - 2;
        keep.remove(at);
    }
    if total(&keep) > max {
        return Vec::new();
    }
    let mut out = Vec::new();
    for (n, i) in keep.iter().enumerate() {
        if n > 0 {
            out.push(Span::raw("  "));
        }
        out.extend(pieces[*i].iter().cloned());
    }
    out
}

/// A label/value line: the label in a fixed column (`t3`), the value spans after it.
#[must_use]
pub fn field(label: &str, label_w: usize, value: Vec<Span<'static>>) -> Line<'static> {
    let mut spans = vec![Span::styled(left(label, label_w), th().caption())];
    spans.extend(value);
    Line::from(spans)
}

/// A usage bar `w` cells wide: `━` for the filled part in `hue`, `─` for the rest in `rule`.
#[must_use]
pub fn bar(frac: f64, w: usize, hue: Color) -> Vec<Span<'static>> {
    let t = th();
    let full = ((frac.clamp(0.0, 1.0) * w as f64).round() as usize).min(w);
    let track = if t.mono { t.caption() } else { Style::new().fg(t.rule_hi) };
    vec![
        Span::styled(t.glyph(t.glyphs.rule_strong).repeat(full), t.hue(hue)),
        Span::styled(t.glyph(t.glyphs.rule).repeat(w - full), track),
    ]
}

/// The spinner frame at `ms` (80 ms a frame) from the theme's spinner glyphs; with motion off a steady dot.
#[must_use]
pub fn spinner(ms: u64, motion: bool) -> &'static str {
    let t = th();
    if motion {
        nth_char(t.glyph(t.glyphs.spinner), (ms / 80) as usize)
    } else {
        t.glyph(t.glyphs.dot)
    }
}

/// The `n`th character of `glyphs`, counting round.
fn nth_char(glyphs: &'static str, n: usize) -> &'static str {
    let count = glyphs.chars().count().max(1);
    let (at, c) = glyphs.char_indices().nth(n % count).unwrap_or((0, ' '));
    glyphs.get(at..at + c.len_utf8()).unwrap_or(glyphs)
}

/// A rounded box border around `area` in `colour` (floating things only: overlays, the focused composer, map
/// stations, the receipt card).
pub fn rounded(f: &mut Frame<'_>, area: Rect, colour: Color, title: Option<Vec<Span<'static>>>) {
    border(th(), f.buffer_mut(), area, colour, title);
}

/// A rounded border around `area` of `buf` in `colour` of `t`, the title on its top edge.
pub fn border(t: &Theme, buf: &mut Buffer, area: Rect, colour: Color, title: Option<Vec<Span<'static>>>) {
    use ratatui::widgets::{Block, BorderType, Widget};
    let mut block = Block::bordered().border_type(BorderType::Rounded).border_style(t.hue(colour));
    if let Some(title) = title {
        let mut spans = vec![Span::raw(" ")];
        spans.extend(title);
        spans.push(Span::raw(" "));
        block = block.title(Line::from(spans));
    }
    block.render(area.intersection(buf.area), buf);
}

// ---- the quiet table ---------------------------------------------------------------------------------------------

/// One column of a quiet table: its header (`t3`), its natural width, right-aligned (numbers), and whether it takes
/// the spare room (one column does).
#[derive(Debug, Clone, Copy)]
pub struct Col {
    pub title: &'static str,
    pub width: u16,
    pub right: bool,
    pub flex: bool,
}

impl Col {
    #[must_use]
    pub const fn left(title: &'static str, width: u16) -> Col {
        Col { title, width, right: false, flex: false }
    }
    #[must_use]
    pub const fn num(title: &'static str, width: u16) -> Col {
        Col { title, width, right: true, flex: false }
    }
    #[must_use]
    pub const fn flex(title: &'static str, width: u16) -> Col {
        Col { title, width, right: false, flex: true }
    }
}

/// The widths the columns get in `w` cells (a 2-cell marker and 2-cell gaps): the flex column takes the spare room;
/// short of room, columns from the right drop whole, then the flex column shrinks to 6.
#[must_use]
pub fn col_widths(cols: &[Col], w: u16) -> Vec<u16> {
    let mut out: Vec<u16> = cols.iter().map(|c| c.width).collect();
    let need = |out: &[u16]| 2 + out.iter().filter(|x| **x > 0).map(|x| x + 2).sum::<u16>();
    let mut i = out.len();
    while need(&out) > w && i > 1 {
        i -= 1;
        if !cols[i].flex {
            out[i] = 0;
        }
    }
    if let Some(f) = cols.iter().position(|c| c.flex) {
        let used = need(&out);
        if used <= w {
            out[f] += w - used;
        } else {
            out[f] = out[f].saturating_sub(used - w).max(6);
        }
    }
    out
}

/// A table without borders: a `t3` header row, then rows of spans per column (each cut to its width); the selected
/// row gets `▸` and, while focused, the `bg3` band. Rows scroll so the selected one shows. Returns the rows drawn.
pub fn table(
    f: &mut Frame<'_>,
    area: Rect,
    cols: &[Col],
    rows: &[Vec<Vec<Span<'static>>>],
    selected: Option<usize>,
    focused: bool,
) -> usize {
    let t = th();
    if area.height == 0 {
        return 0;
    }
    let widths = col_widths(cols, area.width);
    let line = |cells: Vec<Vec<Span<'static>>>, marker: Span<'static>| {
        let mut spans = vec![marker];
        for (k, (cell, c)) in cells.into_iter().zip(cols).enumerate() {
            let w = widths[k] as usize;
            if w == 0 {
                continue;
            }
            spans.push(Span::raw("  "));
            let cell = trunc_spans(cell, w);
            let pad = " ".repeat(w.saturating_sub(line_width(&cell)));
            if c.right {
                spans.push(Span::raw(pad));
                spans.extend(cell);
            } else {
                spans.extend(cell);
                spans.push(Span::raw(pad));
            }
        }
        spans
    };
    let head: Vec<Vec<Span<'static>>> =
        cols.iter().map(|c| vec![Span::styled(c.title.to_string(), t.caption())]).collect();
    let buf = f.buffer_mut();
    let mut spans = line(head, Span::raw(""));
    spans.remove(1);
    put(buf, area.x + 2, area.y, area.width.saturating_sub(2), spans);
    let room = area.height.saturating_sub(1) as usize;
    let sel = selected.unwrap_or(0);
    let start = sel.saturating_sub(room.saturating_sub(1)).min(rows.len().saturating_sub(room));
    let mut drawn = 0;
    for (i, r) in rows.iter().enumerate().skip(start).take(room) {
        let y = area.y + 1 + drawn as u16;
        let is_sel = selected == Some(i);
        let marker = if is_sel {
            Span::styled(t.glyph(t.glyphs.disclosure), if focused { t.hue(t.accent) } else { t.caption() })
        } else {
            Span::raw(" ")
        };
        let mut spans = line(r.clone(), marker);
        // the marker sits in the first two cells; the first gap is the marker's
        spans.remove(1);
        spans.insert(1, Span::raw(" "));
        put(f.buffer_mut(), area.x, y, area.width, spans);
        if is_sel && focused {
            tint(f, Rect { x: area.x, y, width: area.width, height: 1 }, t.selected());
        }
        drawn += 1;
    }
    drawn
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn text_is_cut_with_an_ellipsis_and_numbers_align_right() {
        assert_eq!(trunc("Hỏa ảnh đồng nhân", 8), "Hỏa ảnh…");
        assert_eq!(trunc("火影同人", 5), "火影…");
        assert_eq!(trunc("short", 10), "short");
        assert_eq!(left("ab", 4), "ab  ");
        assert_eq!(right("$0.62", 7), "  $0.62");
        assert_eq!(width("火影"), 4);
    }

    #[test]
    fn hints_drop_whole_items_and_keep_the_last() {
        let list = [("j/k", "move"), ("⏎", "act"), ("a", "answer"), ("?", "keys")];
        let text = |max| hints(&list, max).iter().map(|s| s.content.to_string()).collect::<String>();
        assert_eq!(text(80), "j/k move  ⏎ act  a answer  ? keys");
        assert_eq!(text(24), "j/k move  ⏎ act  ? keys");
        assert_eq!(text(6), "? keys");
    }

    #[test]
    fn bars_and_spinners() {
        let b: String = bar(0.31, 12, th().t3).iter().map(|s| s.content.to_string()).collect();
        assert_eq!(b, "━━━━────────");
        assert_eq!(spinner(0, false), "●");
        assert_eq!(spinner(85, true), "⠙");
    }
}
