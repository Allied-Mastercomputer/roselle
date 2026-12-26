//! Numbers that stand on a picture or over the screen.

use gpui_kit::{App, Hsla, IntoElement, ParentElement, RenderOnce, Styled, Window, div};

use super::{Look, Styling, shadows};

/// The number of a picture among others, in the colours the app marks with: the same in every theme.
#[derive(IntoElement)]
pub struct CountBadge {
    pub value: usize,
    pub color: Hsla,
    /// The colour of the digits.
    pub ink: Hsla,
}

impl RenderOnce for CountBadge {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        div()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .size(look.density.control_sm)
            .rounded(look.radius.pill)
            .bg(self.color)
            .text(&look.text.label_14_strong)
            .text_color(self.ink)
            .child(self.value.to_string())
    }
}

/// The seconds left before something starts.
#[derive(IntoElement)]
pub struct Countdown(pub u32);

impl RenderOnce for Countdown {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        div()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .size(look.part.placeholder_height)
            .rounded(look.radius.pill)
            .bg(look.color.surface_overlay)
            .shadow(shadows(look.elevation.menu))
            .text(&look.text.heading_32)
            .text_color(look.color.text_primary)
            .child(self.0.to_string())
    }
}
