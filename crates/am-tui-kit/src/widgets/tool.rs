//! A tool card: one tool call in an agent's transcript: its state, name and argument, the time it took, and the first
//! lines of its output under a `⎿`.

use super::{fill_in, put, put_right, width};
use crate::theme::Theme;
use ratatui::buffer::Buffer;
use ratatui::layout::Rect;
use ratatui::text::Span;

/// Where a tool call is.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ToolState {
    /// Waiting for the user's approval.
    Asking,
    /// Running; `frame` is the spinner's glyph.
    Running {
        frame: &'static str,
    },
    Done,
    Failed,
    /// The user said no.
    Denied,
}

/// A tool card's data.
#[derive(Debug, Clone, Copy)]
pub struct ToolCard<'a> {
    pub state: ToolState,
    pub name: &'a str,
    pub detail: &'a str,
    pub elapsed: Option<&'a str>,
    pub output: &'a [&'a str],
    /// Output lines shown at most; the rest are counted.
    pub max_output: usize,
    pub selected: bool,
}

impl ToolCard<'_> {
    fn hidden(&self) -> usize {
        self.output.len().saturating_sub(self.max_output)
    }

    /// The rows the card takes.
    #[must_use]
    pub fn height(&self) -> u16 {
        let shown = self.output.len().min(self.max_output);
        (1 + shown + usize::from(self.hidden() > 0)) as u16
    }

    pub fn draw(&self, t: &Theme, area: Rect, buf: &mut Buffer) {
        let h = self.height().min(area.height);
        if h == 0 || area.width < 8 {
            return;
        }
        let rect = Rect { height: h, ..area };
        if self.selected {
            fill_in(t, buf, rect, t.bg2);
        }
        let (icon, hue) = match self.state {
            ToolState::Asking => ("?", t.warn),
            ToolState::Running { frame } => (frame, t.run),
            ToolState::Done => (t.glyph(t.glyphs.status_done), t.ok),
            ToolState::Failed => (t.glyph(t.glyphs.status_failed), t.fail),
            ToolState::Denied => ("⊘", t.t3),
        };
        let time = self.elapsed.map_or_default(|e| vec![Span::styled(e.to_string(), t.caption())]);
        let time_w = self.elapsed.map_or(0, |e| width(e) as u16 + 2);
        let room = rect.width.saturating_sub(time_w);
        let head = vec![
            Span::styled(format!("{icon} "), t.hue(hue)),
            Span::styled(self.name.to_string(), t.title()),
            Span::styled(format!(" {}", self.detail), t.label()),
        ];
        put(buf, rect.x, rect.y, room, head);
        if time_w > 0 {
            put_right(buf, rect.right(), rect.y, time_w, time);
        }
        let out_style = if self.state == ToolState::Failed { t.hue(t.fail) } else { t.label() };
        let mut y = rect.y + 1;
        for (k, line) in self.output.iter().take(self.max_output).enumerate() {
            if y >= rect.bottom() {
                return;
            }
            let lead = if k == 0 { "  ⎿ " } else { "    " };
            put(
                buf,
                rect.x,
                y,
                rect.width,
                vec![Span::styled(lead, t.caption()), Span::styled(line.to_string(), out_style)],
            );
            y += 1;
        }
        let hidden = self.hidden();
        if hidden > 0 && y < rect.bottom() {
            let dots = t.glyph(t.glyphs.ellipsis);
            let more = if hidden == 1 { format!("{dots} 1 more line") } else { format!("{dots} {hidden} more lines") };
            put(buf, rect.x + 4, y, rect.width.saturating_sub(4), vec![Span::styled(more, t.caption())]);
        }
    }
}
