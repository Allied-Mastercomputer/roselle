//! Typing right on a picture.

use gpui_kit::component::Size;
use gpui_kit::component::input::{Textarea, TextareaState};
use gpui_kit::{
    App, Bounds, Entity, FontWeight, InteractiveElement, IntoElement, ParentElement, Pixels, RenderOnce, SharedString,
    Styled, Window, div, prelude::FluentBuilder,
};

use super::Look;

/// The field in which words on a picture are typed, right over them. Its own letters are clear, since the app draws those
/// that are seen; only the caret and what is picked are the field's.
#[derive(IntoElement)]
pub struct WordsField {
    state: Entity<TextareaState>,
    room: Bounds<Pixels>,
    letters: Pixels,
    line: Pixels,
    family: Option<SharedString>,
    weight: FontWeight,
    centered: bool,
}

impl WordsField {
    /// `room` is where the words stand in the container, without the space around them. `letters` and `line` are the
    /// size of the drawn letters and the height of a drawn line, on the screen.
    pub fn new(state: &Entity<TextareaState>, room: Bounds<Pixels>, letters: Pixels, line: Pixels) -> Self {
        let (state, weight) = (state.clone(), FontWeight::SEMIBOLD);
        Self { state, room, letters, line, family: None, weight, centered: false }
    }

    /// The typeface of the drawn letters.
    pub fn family(mut self, family: impl Into<SharedString>) -> Self {
        self.family = Some(family.into());
        self
    }

    /// The weight of the drawn letters; semibold until this is called.
    pub fn weight(mut self, weight: FontWeight) -> Self {
        self.weight = weight;
        self
    }

    /// The words stand in the middle and the room does not grow, as in a round sign.
    pub fn centered(mut self) -> Self {
        self.centered = true;
        self
    }
}

impl RenderOnce for WordsField {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let d = &look.density;
        // the library keeps its letters this far from the edge of the field
        let (side, top) = (Size::default().input_px(), Size::default().input_py());
        let next = if self.centered { Pixels::ZERO } else { d.control_height };
        let field = Textarea::new(&self.state)
            .appearance(false)
            .size_full()
            .text_color(gpui_kit::transparent_black())
            .text_size(self.letters)
            .line_height(self.line)
            .font_weight(self.weight)
            .when_some(self.family, Styled::font_family)
            .when(self.centered, Styled::text_center);
        div()
            .absolute()
            .occlude()
            .left(self.room.origin.x - side)
            .top(self.room.origin.y - top)
            .min_w(self.room.size.width + side * 2.0 + next)
            .h((self.room.size.height + top * 2.0).max(d.control_sm))
            .child(field)
    }
}
