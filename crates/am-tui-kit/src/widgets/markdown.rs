//! Markdown as an agent writes it, in theme roles: headings, paragraphs with `**strong**`, `*emphasis*`, ``code``
//! and `[links](…)`, lists, quotes, fenced code and rules. Enough for a transcript: no tables, no HTML.

use super::{flow, is_wide, trunc};
use crate::theme::Theme;
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};

fn find(chars: &[char], from: usize, c: char) -> Option<usize> {
    chars.iter().skip(from).position(|x| *x == c).map(|p| p + from)
}

fn push(out: &mut Vec<Span<'static>>, run: &mut String, style: Style) {
    if !run.is_empty() {
        out.push(Span::styled(std::mem::take(run), style));
    }
}

/// Inline marks in `s` on `base`.
fn inline(t: &Theme, s: &str, base: Style) -> Vec<Span<'static>> {
    let chars: Vec<char> = s.chars().collect();
    let mut out = Vec::new();
    let mut run = String::new();
    let (mut strong, mut em) = (false, false);
    let style = |strong: bool, em: bool| {
        let mut st = base;
        if strong {
            st = st.add_modifier(Modifier::BOLD);
        }
        if em {
            st = st.add_modifier(Modifier::ITALIC);
        }
        st
    };
    let mut i = 0;
    while i < chars.len() {
        let c = chars[i];
        let next = chars.get(i + 1).copied();
        if c == '\\' && next.is_some_and(|n| n.is_ascii_punctuation()) {
            run.extend(next);
            i += 2;
            continue;
        }
        if c == '`' {
            if let Some(end) = find(&chars, i + 1, '`') {
                push(&mut out, &mut run, style(strong, em));
                out.push(Span::styled(chars[i + 1..end].iter().collect::<String>(), t.hue(t.info)));
                i = end + 1;
                continue;
            }
        }
        if c == '*' && next == Some('*') {
            push(&mut out, &mut run, style(strong, em));
            strong = !strong;
            i += 2;
            continue;
        }
        if c == '*' && (em || next.is_some_and(|n| !n.is_whitespace())) {
            push(&mut out, &mut run, style(strong, em));
            em = !em;
            i += 1;
            continue;
        }
        if c == '[' {
            let link = find(&chars, i + 1, ']')
                .filter(|close| chars.get(close + 1) == Some(&'('))
                .and_then(|close| find(&chars, close + 2, ')').map(|end| (close, end)));
            if let Some((close, end)) = link {
                push(&mut out, &mut run, style(strong, em));
                let text: String = chars[i + 1..close].iter().collect();
                out.push(Span::styled(text, t.hue(t.accent).add_modifier(Modifier::UNDERLINED)));
                i = end + 1;
                continue;
            }
        }
        run.push(c);
        i += 1;
    }
    push(&mut out, &mut run, style(strong, em));
    out
}

/// A list item's marker and text: `- x`, `* x`, `+ x`, `12. x`.
fn item(s: &str) -> Option<(String, &str)> {
    for bullet in ["- ", "* ", "+ "] {
        if let Some(rest) = s.strip_prefix(bullet) {
            let t = crate::theme::theme();
            return Some((format!("{} ", t.glyph(t.glyphs.bullet)), rest));
        }
    }
    let digits = s.chars().take_while(char::is_ascii_digit).count();
    if digits > 0 {
        if let Some(rest) = s[digits..].strip_prefix(". ") {
            return Some((format!("{}. ", &s[..digits]), rest));
        }
    }
    None
}

fn is_rule(s: &str) -> bool {
    let s: String = s.chars().filter(|c| *c != ' ').collect();
    s.len() >= 3 && ["-", "*", "_"].iter().any(|m| s.chars().all(|c| c.to_string() == *m))
}

/// Joins soft-wrapped paragraph lines: a space between words, none between wide characters.
fn join(para: &mut String, line: &str) {
    let wide = para.chars().last().is_some_and(is_wide) || line.chars().next().is_some_and(is_wide);
    if !para.is_empty() && !wide {
        para.push(' ');
    }
    para.push_str(line);
}

/// A block whose lines are still coming: soft-wrapped lines join it until a blank line or another block starts.
struct Open {
    text: String,
    style: Style,
    first: Vec<Span<'static>>,
    rest: Vec<Span<'static>>,
}

impl Open {
    fn plain(style: Style) -> Open {
        Open { text: String::new(), style, first: Vec::new(), rest: Vec::new() }
    }
}

/// `src` laid out in `width` cells.
#[must_use]
pub fn markdown(t: &Theme, src: &str, width: u16) -> Vec<Line<'static>> {
    let width = width as usize;
    let mut out: Vec<Line<'static>> = Vec::new();
    let mut open: Option<Open> = None;
    let mut fence = false;
    let flush = |open: &mut Option<Open>, out: &mut Vec<Line<'static>>| {
        if let Some(b) = open.take() {
            out.extend(flow(&inline(t, &b.text, b.style), width, &b.first, &b.rest));
        }
    };
    for raw in src.lines() {
        let line = raw.trim_end();
        if line.trim_start().starts_with("```") {
            flush(&mut open, &mut out);
            fence = !fence;
            continue;
        }
        if fence {
            let code = format!("  {}", trunc(line, width.saturating_sub(4)));
            let pad = width.saturating_sub(super::width(&code));
            let ground = t.surface(t.bg2);
            out.push(Line::from(vec![
                Span::styled(code, t.label().patch(ground)),
                Span::styled(" ".repeat(pad), ground),
            ]));
            continue;
        }
        let body = line.trim_start();
        let indent = (line.len() - body.len()) / 2 * 2;
        if body.is_empty() {
            flush(&mut open, &mut out);
            out.push(Line::default());
            continue;
        }
        let hashes = body.chars().take_while(|c| *c == '#').count();
        if (1..=6).contains(&hashes) && body[hashes..].starts_with(' ') {
            flush(&mut open, &mut out);
            let style = match hashes {
                1 => t.hue(t.accent).add_modifier(Modifier::BOLD),
                2 => t.title(),
                _ => t.label().add_modifier(Modifier::BOLD),
            };
            out.extend(flow(&inline(t, body[hashes + 1..].trim(), style), width, &[], &[]));
            continue;
        }
        if is_rule(body) {
            flush(&mut open, &mut out);
            out.push(Line::from(Span::styled(t.glyph(t.glyphs.rule).repeat(width), t.hue(t.rule))));
            continue;
        }
        if let Some(quote) = body.strip_prefix('>') {
            flush(&mut open, &mut out);
            let bar = vec![Span::styled(format!("{} ", t.glyph(t.glyphs.quote_bar)), t.hue(t.rule_hi))];
            open = Some(Open { text: quote.trim_start().to_string(), style: t.label(), first: bar.clone(), rest: bar });
            continue;
        }
        if let Some((marker, rest)) = item(body) {
            flush(&mut open, &mut out);
            let pad = " ".repeat(indent);
            let first = vec![Span::raw(pad.clone()), Span::styled(marker.clone(), t.caption())];
            let hang = vec![Span::raw(format!("{pad}{}", " ".repeat(super::width(&marker))))];
            open = Some(Open { text: rest.to_string(), style: t.body(), first, rest: hang });
            continue;
        }
        join(&mut open.get_or_insert_with(|| Open::plain(t.body())).text, body);
    }
    flush(&mut open, &mut out);
    out
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::theme::Caps;

    fn text(lines: &[Line<'_>]) -> Vec<String> {
        lines.iter().map(|l| l.spans.iter().map(|s| s.content.as_ref()).collect()).collect()
    }

    #[test]
    fn inline_marks_turn_into_styles() {
        let t = Theme::resolve(&am_tokens::NEUTRAL, &Caps::text());
        let spans = inline(&t, "a **b** *c* `d` [e](http://x) 5 * 3", t.body());
        let words: Vec<&str> = spans.iter().map(|s| s.content.as_ref()).collect();
        assert_eq!(words, ["a ", "b", " ", "c", " ", "d", " ", "e", " 5 * 3"]);
        assert!(spans[1].style.add_modifier.contains(Modifier::BOLD));
        assert!(spans[3].style.add_modifier.contains(Modifier::ITALIC));
    }

    #[test]
    fn soft_breaks_join_and_cjk_joins_without_a_space() {
        let t = Theme::resolve(&am_tokens::NEUTRAL, &Caps::text());
        assert_eq!(text(&markdown(&t, "one\ntwo", 20)), ["one two"]);
        assert_eq!(text(&markdown(&t, "城头\n风大", 20)), ["城头风大"]);
        assert_eq!(text(&markdown(&t, "1. first\n  - inner\n    more", 20)), ["1. first", "  • inner more"]);
    }
}
