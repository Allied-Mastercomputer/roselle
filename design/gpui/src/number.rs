//! A number that is typed, moved by steps, or picked.

use std::rc::Rc;

use gpui_kit::component::Sizable;
use gpui_kit::component::input::{Input, InputEvent, InputState};
use gpui_kit::{
    App, AppContext, ClickEvent, Context, Div, ElementId, Entity, Focusable, InteractiveElement, IntoElement,
    KeyDownEvent, ParentElement, Pixels, RenderOnce, SharedString, Stateful, StatefulInteractiveElement, Styled,
    Subscription, Window, div, prelude::FluentBuilder,
};

use super::choice::dropdown;
use super::{Change, Icon, Look, Styling, found_by};

/// What a `NumberField` keeps between two pictures of it: the words in it, and what the app gave it last.
struct Typed {
    input: Entity<InputState>,
    value: f32,
    range: (f32, f32),
    change: Change<f32>,
    _heard: Subscription,
}

impl Typed {
    fn new(value: f32, range: (f32, f32), change: Change<f32>, window: &mut Window, cx: &mut Context<Self>) -> Self {
        let input = cx.new(|cx| InputState::new(window, cx).default_value(value.to_string()));
        let heard = cx.subscribe_in(&input, window, |typed, _, event: &InputEvent, window, cx| {
            if matches!(event, InputEvent::PressEnter { .. } | InputEvent::Blur) {
                typed.take(window, cx);
            }
        });
        Self { input, value, range, change, _heard: heard }
    }

    /// What was typed counts, brought inside the range; what is no number is taken back.
    fn take(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let words = self.input.read(cx).value().replace(',', ".");
        match words.trim().parse::<f32>() {
            Ok(to) if to.is_finite() => self.go(to, window, cx),
            _ => self.show(window, cx),
        }
    }

    fn go(&mut self, to: f32, window: &mut Window, cx: &mut Context<Self>) {
        let (value, change) = (to.clamp(self.range.0, self.range.1), self.change.clone());
        let new = (value - self.value).abs() > f32::EPSILON;
        self.value = value;
        self.show(window, cx);
        if new {
            // the app may draw this field again at once, so it is told after this
            window.defer(cx, move |window, cx| change(&value, window, cx));
        }
    }

    fn show(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let words = self.value.to_string();
        self.input.update(cx, |input, cx| input.set_value(words, window, cx));
    }
}

/// A number that is typed, moved by one step at its sides, or picked from the usual ones. What is typed counts on Enter
/// or when the field is left. The arrow keys up and down move it by a step, or ten with Shift.
#[derive(IntoElement)]
pub struct NumberField {
    id: SharedString,
    label: SharedString,
    value: f32,
    range: (f32, f32),
    step: f32,
    unit: Option<SharedString>,
    presets: Vec<f32>,
    plain: bool,
    change: Change<f32>,
}

impl NumberField {
    /// `label` is for a screen reader. The value stays in `range`, its smallest and its largest.
    pub fn new(
        id: impl Into<SharedString>,
        label: impl Into<SharedString>,
        value: f32,
        range: (f32, f32),
        change: impl Fn(&f32, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            value,
            range,
            step: 1.0,
            unit: None,
            presets: Vec::new(),
            plain: false,
            change: Rc::new(change),
        }
    }

    pub fn step(mut self, step: f32) -> Self {
        self.step = step;
        self
    }

    pub fn unit(mut self, unit: impl Into<SharedString>) -> Self {
        self.unit = Some(unit.into());
        self
    }

    /// The usual ones, in a menu.
    pub fn presets(mut self, presets: impl IntoIterator<Item = f32>) -> Self {
        self.presets = presets.into_iter().collect();
        self
    }

    /// Only the number after its unit, as wide as there is room, where several stand together.
    pub fn plain(mut self) -> Self {
        self.plain = true;
        self
    }
}

/// How wide the words are: enough for the longest number there can be, so that the field keeps its width.
fn room(range: (f32, f32), step: f32, look: &Look) -> Pixels {
    let d = &look.density;
    let whole = |v: f32| v.trunc().to_string().len();
    let part = step.to_string().split_once('.').map_or(0, |(_, part)| part.len() + 1);
    match whole(range.0).max(whole(range.1)) + part {
        0..=2 => d.icon_xl,
        3 => d.control_height,
        _ => d.control_lg,
    }
}

/// What opens the menu of the usual ones.
fn opener(id: &SharedString, look: &Look) -> Stateful<Div> {
    let (c, d) = (&look.color, &look.density);
    div()
        .id(ElementId::from(id.clone()))
        .debug_selector(|| id.to_string())
        .flex()
        .items_center()
        .justify_center()
        .w(d.icon_xl)
        .h(d.control_sm)
        .border_l(look.border.default)
        .border_color(c.line_subtle)
        .cursor_pointer()
        .tab_index(0)
        .hover(|s| s.bg(c.surface_hover))
        .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
        .child(Icon::ChevronDown.draw(d.icon_sm, c.text_secondary))
}

impl RenderOnce for NumberField {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, value, range, step) = (&look.color, &look.density, self.value, self.range, self.step);
        let part = |name: &str| SharedString::from(format!("{}-{name}", self.id));
        let first = self.change.clone();
        let typed = window.use_keyed_state(ElementId::from(part("typed")), cx, |window, cx| {
            Typed::new(value, range, first, window, cx)
        });
        typed.update(cx, |typed, cx| {
            (typed.range, typed.change) = (range, self.change.clone());
            if (typed.value - value).abs() > f32::EPSILON {
                typed.value = value;
                typed.show(window, cx);
            }
        });
        let input = typed.read(cx).input.clone();
        let focused = input.focus_handle(cx).is_focused(window);
        let side = |name: &'static str, icon: Icon, by: f32| {
            let (off, typed) = (if by < 0.0 { value <= range.0 } else { value >= range.1 }, typed.clone());
            div()
                .id(ElementId::from(part(name)))
                .debug_selector(|| found_by(&part(name), off))
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .w(d.icon_xl)
                .h_full()
                .child(icon.draw(d.icon_sm, c.text_secondary))
                .when(off, |s| s.opacity(look.opacity.disabled))
                .when(!off, |s| {
                    s.cursor_pointer().hover(|s| s.bg(c.surface_hover)).on_click(move |_: &ClickEvent, window, cx| {
                        typed.update(cx, |typed, cx| typed.go(value + by, window, cx));
                    })
                })
        };
        let unit = self.unit.map(|unit| div().text(&look.text.label_12).text_color(c.text_secondary).child(unit));
        let (before, after) = if self.plain { (unit, None) } else { (None, unit.map(|unit| unit.pr(d.inset_tight))) };
        let keys = typed.clone();
        let words = div()
            .debug_selector(|| part("input").to_string())
            .map(|s| if self.plain { s.flex_1().min_w_0() } else { s.w(room(range, step, &look)) })
            .capture_key_down(move |event: &KeyDownEvent, window, cx| {
                let by = match event.keystroke.key.as_str() {
                    "up" => step,
                    "down" => -step,
                    _ => return,
                };
                let by = if event.keystroke.modifiers.shift { by * 10.0 } else { by };
                cx.stop_propagation();
                keys.update(cx, |typed, cx| {
                    let from = typed.value;
                    typed.go(from + by, window, cx);
                });
            })
            .child(
                Input::new(&input)
                    .appearance(false)
                    .aria_label(self.label)
                    .with_size(d.control_xs)
                    .px_0()
                    .text_center()
                    .text(&look.text.label_13),
            );
        let presets = (!self.presets.is_empty()).then(|| {
            let (picked, usual) = (typed.clone(), self.presets.clone());
            let chosen = usual.iter().position(|preset| (preset - value).abs() < f32::EPSILON);
            let names = usual.iter().map(|preset| SharedString::from(preset.to_string())).collect();
            let change: Change<usize> = Rc::new(move |i, window, cx| {
                let to = usual[*i];
                picked.update(cx, |typed, cx| typed.go(to, window, cx));
            });
            dropdown(&part("presets"), names, chosen, &change, |_| opener(&part("usual"), &look), window, cx)
        });
        div()
            .flex()
            .items_center()
            .h(d.control_sm)
            .rounded(look.radius.control)
            .border(look.border.default)
            .border_color(if focused { c.line_focus } else { c.line_subtle })
            .bg(c.surface_ground)
            .text_color(c.text_primary)
            .map(|s| if self.plain { s.w_full().min_w_0().px(d.inset).gap(d.inline_gap) } else { s.flex_none() })
            .when(!self.plain, |s| s.child(side("less", Icon::Minus, -step)))
            .children(before)
            .child(words)
            .children(after)
            .when(!self.plain, |s| s.child(side("more", Icon::Plus, step)))
            .children(presets)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn there_is_room_for_the_longest_number() {
        let look = Look::default();
        let d = &look.density;
        assert_eq!(room((6.0, 60.0), 1.0, &look), d.icon_xl);
        assert_eq!(room((50.0, 300.0), 10.0, &look), d.control_height);
        assert_eq!(room((-20.0, 20.0), 1.0, &look), d.control_height, "a minus is a sign too");
        assert_eq!(room((0.0, 9999.0), 1.0, &look), d.control_lg);
        assert_eq!(room((0.5, 20.0), 0.5, &look), d.control_lg, "20.5 is as long as 1000");
    }
}
