//! A line of text the person types.

use gpui_kit::component::Sizable;
use gpui_kit::component::input::{Input, InputState};
use gpui_kit::{
    App, Entity, Focusable, IntoElement, ParentElement, RenderOnce, SharedString, Styled, Window, div,
    prelude::FluentBuilder,
};

use super::{Look, Styling};

/// One line of text in a frame. The app keeps its `InputState`, which knows the words, the caret and the keyboard's
/// own way of composing letters.
#[derive(IntoElement)]
pub struct Field {
    state: Entity<InputState>,
    label: SharedString,
    plain: bool,
    small: bool,
}

impl Field {
    /// `label` names the field for a screen reader.
    pub fn new(state: &Entity<InputState>, label: impl Into<SharedString>) -> Self {
        Self { state: state.clone(), label: label.into(), plain: false, small: false }
    }

    /// Lower, with smaller words, beside other small controls.
    pub fn small(mut self) -> Self {
        self.small = true;
        self
    }

    /// Without a frame, for words that are edited where they stand.
    pub fn plain(mut self) -> Self {
        self.plain = true;
        self
    }
}

impl RenderOnce for Field {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let words = if self.small { &look.text.copy_13 } else { &look.text.body };
        let focused = self.state.focus_handle(cx).is_focused(window);
        div()
            .flex()
            .items_center()
            .w_full()
            .min_w_0()
            .rounded(look.radius.control)
            .text(words)
            .text_color(c.text_primary)
            .border(look.border.default)
            .map(|s| {
                if self.plain {
                    s.h(d.control_sm).px(d.inset_tight)
                } else {
                    s.h(if self.small { d.control_sm } else { d.control_height }).px(d.control_padding)
                }
            })
            .border_color(match (focused, self.plain) {
                (true, _) => c.line_focus,
                (false, true) => gpui_kit::transparent_black(),
                (false, false) => c.line_subtle,
            })
            .when(!self.plain, |s| s.bg(c.surface_ground))
            .child(
                Input::new(&self.state)
                    .appearance(false)
                    .aria_label(self.label)
                    .with_size(d.control_sm)
                    .px_0()
                    .text(words),
            )
    }
}
