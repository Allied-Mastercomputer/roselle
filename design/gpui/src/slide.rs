//! A value picked along a track.

use std::rc::Rc;

use gpui_kit::{
    App, AppContext, Context, DragMoveEvent, ElementId, Empty, InteractiveElement, IntoElement, KeyDownEvent,
    ParentElement, Render, RenderOnce, SharedString, StatefulInteractiveElement, Styled, Window, div,
    prelude::FluentBuilder, relative,
};

use am_tokens::Shade;

use super::{Change, Checkbox, Look, Styling, shadows};

/// A value from 0 to 1 picked along a track, without words, as among the tools of a bar. The arrow keys move it by a small
/// step.
#[derive(IntoElement)]
pub struct Slider {
    id: SharedString,
    value: f32,
    disabled: bool,
    change: Change<f32>,
}

impl Slider {
    pub fn new(
        id: impl Into<SharedString>,
        value: f32,
        change: impl Fn(&f32, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self { id: id.into(), value: value.clamp(0.0, 1.0), disabled: false, change: Rc::new(change) }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// A value from 0 to 1 with its name before it and what it is now after it. The arrow keys move it by a small step.
#[derive(IntoElement)]
pub struct SliderRow {
    id: SharedString,
    label: SharedString,
    shown: SharedString,
    value: f32,
    automatic: Option<Checkbox>,
    disabled: bool,
    change: Change<f32>,
}

impl SliderRow {
    /// `shown` is the value in words, as in "38 %".
    pub fn new(
        id: impl Into<SharedString>,
        label: impl Into<SharedString>,
        shown: impl Into<SharedString>,
        value: f32,
        change: impl Fn(&f32, &mut Window, &mut App) + 'static,
    ) -> Self {
        let (id, label, shown) = (id.into(), label.into(), shown.into());
        Self {
            id,
            label,
            shown,
            value: value.clamp(0.0, 1.0),
            automatic: None,
            disabled: false,
            change: Rc::new(change),
        }
    }

    /// The device can also set it by itself; the app switches that off when the slider is moved.
    pub fn automatic(mut self, automatic: Checkbox) -> Self {
        self.automatic = Some(automatic);
        self
    }

    /// It has no effect now, such as while what it belongs to is off.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// How far an arrow key goes.
const STEP: f32 = 0.05;

/// Which slider is dragged.
#[derive(Clone)]
struct Thumb(SharedString);

/// What follows the pointer while the thumb is dragged: nothing, the thumb itself moves.
struct Unseen;

impl Render for Unseen {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        Empty
    }
}

impl RenderOnce for Slider {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, value) = (&look.color, &look.density, self.value);
        let (id, dragged, typed) = (self.id.clone(), self.change.clone(), self.change);
        let thumb = div()
            .id(ElementId::from(SharedString::from(format!("{}-thumb", self.id))))
            .debug_selector(|| format!("{}-thumb", self.id))
            .absolute()
            .left(relative(value))
            .top((d.bar - d.icon) / 2.0)
            .ml(-d.inset / 2.0)
            .w(d.inset)
            .h(d.icon)
            .rounded(look.radius.check)
            .bg(if look.shade == Shade::Dark { c.text_primary } else { c.surface_ground })
            .shadow(shadows(look.elevation.small))
            .when(!self.disabled, |s| {
                s.cursor_ew_resize()
                    .tab_index(0)
                    .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                    .on_drag(Thumb(self.id.clone()), |_, _, _, cx| cx.new(|_| Unseen))
                    .on_key_down(move |event: &KeyDownEvent, window, cx| {
                        let to = match event.keystroke.key.as_str() {
                            "left" => value - STEP,
                            "right" => value + STEP,
                            _ => return,
                        };
                        typed(&to.clamp(0.0, 1.0), window, cx);
                    })
            });
        div()
            .id(ElementId::from(self.id))
            .relative()
            .flex()
            .items_center()
            .w_full()
            .h(d.bar)
            .when(self.disabled, |s| s.opacity(look.opacity.disabled))
            .on_drag_move(move |event: &DragMoveEvent<Thumb>, window, cx| {
                if event.drag(cx).0 == id {
                    let along = (event.event.position.x - event.bounds.origin.x) / event.bounds.size.width;
                    dragged(&along.clamp(0.0, 1.0), window, cx);
                }
            })
            .child(
                div()
                    .relative()
                    .w_full()
                    .h(d.bar)
                    .rounded(look.radius.pill)
                    .bg(c.surface_active)
                    .child(div().h_full().w(relative(value)).rounded(look.radius.pill).bg(c.accent_default)),
            )
            .child(thumb)
    }
}

impl RenderOnce for SliderRow {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, disabled) = (&look.color, &look.density, self.disabled);
        let words = div()
            .flex()
            .items_center()
            .min_h(d.control_sm)
            .gap(d.row_gap)
            .when(disabled, |s| s.opacity(look.opacity.disabled))
            .child(
                div()
                    .flex_1()
                    .min_w_0()
                    .truncate()
                    .text(&look.text.label_13_strong)
                    .text_color(c.text_primary)
                    .child(self.label),
            )
            .child(div().text(&look.text.label_13).text_color(c.text_secondary).child(self.shown))
            .children(self.automatic);
        let slider = Slider { id: self.id, value: self.value, disabled, change: self.change };
        div().flex().flex_col().w_full().gap(d.row_gap).child(words).child(slider)
    }
}
