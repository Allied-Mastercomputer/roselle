//! One step of a list that was recorded.

use std::rc::Rc;

use gpui_kit::component::input::InputState;
use gpui_kit::{
    App, ClickEvent, ElementId, Entity, InteractiveElement, IntoElement, ParentElement, RenderOnce, SharedString,
    StatefulInteractiveElement, Styled, Window, div, prelude::FluentBuilder,
};

use super::{Act, Button, ButtonSize, Field, Icon, Look, Styling, Tone};

/// Its number, which picks it, its words, which are edited in place, and a button that takes it out.
#[derive(IntoElement)]
pub struct StepRow {
    index: usize,
    words: Entity<InputState>,
    selected: bool,
    field_label: SharedString,
    remove_label: SharedString,
    select: Option<Act>,
    remove: Option<Act>,
}

impl StepRow {
    /// `index` counts from 1. The labels name the words and the button for a screen reader.
    pub fn new(
        index: usize,
        words: &Entity<InputState>,
        field_label: impl Into<SharedString>,
        remove_label: impl Into<SharedString>,
    ) -> Self {
        let (field_label, remove_label) = (field_label.into(), remove_label.into());
        Self { index, words: words.clone(), selected: false, field_label, remove_label, select: None, remove: None }
    }

    pub fn selected(mut self, selected: bool) -> Self {
        self.selected = selected;
        self
    }

    pub fn on_select(mut self, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.select = Some(Rc::new(act));
        self
    }

    pub fn on_remove(mut self, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.remove = Some(Rc::new(act));
        self
    }
}

impl RenderOnce for StepRow {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let (ground, text) =
            if self.selected { (c.accent_default, c.text_on_accent) } else { (c.surface_active, c.text_primary) };
        let remove = self.remove.map(|act| {
            div().flex_none().debug_selector(|| format!("remove step {}", self.index)).child(
                Button::new(("remove-step", self.index), self.remove_label)
                    .icon_only(Icon::Close)
                    .tone(Tone::Ghost)
                    .size(ButtonSize::Small)
                    .on_click(move |window, cx| act(window, cx)),
            )
        });
        div()
            .id(ElementId::from(("step", self.index)))
            .debug_selector(|| format!("step {}", self.index))
            .flex()
            .items_center()
            .gap(d.row_gap)
            .p(d.inset)
            .rounded(look.radius.control_lg)
            .map(|s| if self.selected { s.bg(c.surface_active) } else { s.hover(|s| s.bg(c.surface_hover)) })
            .child(
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .size(d.control_xs)
                    .rounded(look.radius.pill)
                    .bg(ground)
                    .text(&look.text.label_12_strong)
                    .text_color(text)
                    .child(self.index.to_string()),
            )
            .child(div().flex_1().min_w_0().child(Field::new(&self.words, self.field_label).plain()))
            .children(remove)
            .when_some(self.select, |s, act| s.on_click(move |_: &ClickEvent, window, cx| act(window, cx)))
    }
}
