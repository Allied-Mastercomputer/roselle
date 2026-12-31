//! A theme shown by its own colours, whatever theme the app has now.

use am_tokens::Shade;
use am_tokens::window::{COMFORTABLE, WindowTheme};
use gpui_kit::{
    App, IntoElement, ParentElement, Pixels, RenderOnce, SharedString, Styled, Window, div, prelude::FluentBuilder,
    relative,
};

use super::{Look, Styling};

/// The words of a sample: a title, a line under it, something that is on, and something that is recording.
#[derive(Debug, Clone)]
pub struct SampleWords {
    pub title: SharedString,
    pub detail: SharedString,
    pub on: SharedString,
    pub live: SharedString,
}

/// A small piece of an app in one theme, for the tile it is chosen by: the picture of a `MediaTile`.
#[derive(IntoElement)]
pub struct ThemeSample {
    look: Look,
    words: SampleWords,
    corner: Pixels,
    small: bool,
}

impl ThemeSample {
    /// `corner` is the one the tile gives its picture.
    pub fn new(theme: &WindowTheme, shade: Shade, words: SampleWords, corner: Pixels) -> Self {
        Self { look: Look::new(theme, shade, &COMFORTABLE), words, corner, small: false }
    }

    /// For a small tile, as where four stand in a row: only the title, the bar and what is on.
    pub fn small(mut self) -> Self {
        self.small = true;
        self
    }
}

impl RenderOnce for ThemeSample {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let look = self.look;
        let (c, d, pill) = (&look.color, &look.density, look.radius.pill);
        let badge = |words, ground, color| {
            div()
                .flex()
                .items_center()
                .h(d.icon_lg)
                .px(d.inset)
                .rounded(pill)
                .bg(ground)
                .text(&look.text.label_12_strong)
                .text_color(color)
                .child(words)
        };
        div()
            .size_full()
            .flex()
            .flex_col()
            .gap(d.row_gap)
            .p(d.inset_wide)
            .rounded(self.corner)
            .bg(c.surface_ground)
            .child(div().text(&look.text.label_13_strong).text_color(c.text_primary).child(self.words.title))
            .when(self.small, Styled::justify_center)
            .when(!self.small, |s| {
                s.child(div().text(&look.text.label_12).text_color(c.text_secondary).child(self.words.detail))
            })
            .child(
                div()
                    .w_full()
                    .h(d.bar)
                    .rounded(pill)
                    .bg(c.surface_active)
                    .child(div().h_full().w(relative(0.6)).rounded(pill).bg(c.accent_default)),
            )
            .child(div().flex().gap(d.inline_gap).map(|s| {
                if self.small {
                    s.child(badge(self.words.on, c.status_success_bg, c.status_success_fg))
                } else {
                    s.child(badge(self.words.on, c.accent_subtle, c.text_link)).child(badge(
                        self.words.live,
                        c.status_danger_bg,
                        c.status_danger_fg,
                    ))
                }
            }))
    }
}
