//! Styled text flowed into a width: words stay whole, wide (CJK) characters break between any two, styles survive
//! the break, and a hanging prefix starts every line after the first.

use super::{is_wide, line_width};
use ratatui::style::Style;
use ratatui::text::{Line, Span};
use unicode_width::UnicodeWidthChar;

type Cell = (char, Style);

fn cells(word: &[Cell]) -> usize {
    word.iter().map(|(c, _)| c.width().unwrap_or(0)).sum()
}

/// Runs of spaces, runs of other narrow characters (across styles), and single wide characters.
fn words(spans: &[Span<'_>]) -> Vec<Vec<Cell>> {
    let mut out: Vec<Vec<Cell>> = Vec::new();
    let mut cur: Vec<Cell> = Vec::new();
    let mut cur_space = false;
    for span in spans {
        for c in span.content.chars() {
            let cell = (c, span.style);
            if is_wide(c) {
                if !cur.is_empty() {
                    out.push(std::mem::take(&mut cur));
                }
                out.push(vec![cell]);
                continue;
            }
            let space = c == ' ';
            if !cur.is_empty() && space != cur_space {
                out.push(std::mem::take(&mut cur));
            }
            cur_space = space;
            cur.push(cell);
        }
    }
    if !cur.is_empty() {
        out.push(cur);
    }
    out
}

fn finish(prefix: &[Span<'static>], line: &mut Vec<Cell>) -> Line<'static> {
    while line.last().is_some_and(|c| c.0 == ' ') {
        line.pop();
    }
    let mut spans = prefix.to_vec();
    let mut run = String::new();
    let mut style: Option<Style> = None;
    for (c, s) in line.drain(..) {
        if let Some(prev) = style {
            if prev != s {
                spans.push(Span::styled(std::mem::take(&mut run), prev));
            }
        }
        style = Some(s);
        run.push(c);
    }
    if let Some(s) = style {
        spans.push(Span::styled(run, s));
    }
    Line::from(spans)
}

/// `spans` wrapped to `width` cells, `first` before the first line and `rest` before the others; a word wider than
/// a line is cut. Spaces at a break are dropped. Always at least one line.
#[must_use]
pub fn flow(spans: &[Span<'_>], width: usize, first: &[Span<'static>], rest: &[Span<'static>]) -> Vec<Line<'static>> {
    let room = |p: &[Span<'static>]| width.saturating_sub(line_width(p)).max(1);
    let mut lines = Vec::new();
    let mut prefix = first;
    let mut line: Vec<Cell> = Vec::new();
    let mut used = 0;
    for word in words(spans) {
        let w = cells(&word);
        let space = word.first().is_some_and(|c| c.0 == ' ');
        if space && line.is_empty() && !lines.is_empty() {
            continue;
        }
        if used + w <= room(prefix) {
            used += w;
            line.extend(word);
            continue;
        }
        if !line.is_empty() || space {
            lines.push(finish(prefix, &mut line));
            prefix = rest;
            used = 0;
        }
        if space {
            continue;
        }
        for cell in word {
            let cw = cell.0.width().unwrap_or(0);
            if used + cw > room(prefix) && !line.is_empty() {
                lines.push(finish(prefix, &mut line));
                prefix = rest;
                used = 0;
            }
            line.push(cell);
            used += cw;
        }
    }
    if !line.is_empty() || lines.is_empty() {
        lines.push(finish(prefix, &mut line));
    }
    lines
}

#[cfg(test)]
mod tests {
    use super::*;

    fn text(lines: &[Line<'_>]) -> Vec<String> {
        lines.iter().map(|l| l.spans.iter().map(|s| s.content.as_ref()).collect()).collect()
    }

    #[test]
    fn words_stay_whole_cjk_breaks_anywhere_and_the_prefix_hangs() {
        let got = flow(&[Span::raw("keep the lead cold")], 12, &[Span::raw("- ")], &[Span::raw("  ")]);
        assert_eq!(text(&got), ["- keep the", "  lead cold"]);
        let got = flow(&[Span::raw("城头上的风很大。")], 8, &[], &[]);
        assert_eq!(text(&got), ["城头上的", "风很大。"]);
        let got = flow(&[Span::raw("abcdefghij")], 4, &[], &[]);
        assert_eq!(text(&got), ["abcd", "efgh", "ij"]);
        assert_eq!(text(&flow(&[], 4, &[], &[])), [""]);
    }

    #[test]
    fn styles_survive_the_break() {
        let bold = Style::new().add_modifier(ratatui::style::Modifier::BOLD);
        let got = flow(&[Span::raw("one "), Span::styled("two three", bold)], 8, &[], &[]);
        assert_eq!(text(&got), ["one two", "three"]);
        assert_eq!(got[1].spans[0].style, bold);
    }
}
