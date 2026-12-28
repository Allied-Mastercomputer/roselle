//! Choices a window opens with: large tiles, small chips, and a place in the picture.

use std::rc::Rc;

use am_tokens::window::RATIO;
use gpui_kit::{
    App, ClickEvent, ElementId, Hsla, InteractiveElement, IntoElement, ParentElement, RenderOnce, SharedString,
    StatefulInteractiveElement, Styled, Window, div, prelude::FluentBuilder,
};

use super::{Act, Change, Icon, Look, Styling};

/// One of two or three answers to the first question of a window, large enough to be read at a glance.
#[derive(IntoElement)]
pub struct ChoiceTile {
    id: ElementId,
    icon: Icon,
    label: SharedString,
    detail: SharedString,
    selected: bool,
    row: bool,
    act: Act,
}

impl ChoiceTile {
    pub fn new(
        id: impl Into<ElementId>,
        icon: Icon,
        label: impl Into<SharedString>,
        detail: impl Into<SharedString>,
        act: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        let (label, detail) = (label.into(), detail.into());
        Self { id: id.into(), icon, label, detail, selected: false, row: false, act: Rc::new(act) }
    }

    pub fn selected(mut self, selected: bool) -> Self {
        self.selected = selected;
        self
    }

    /// The icon before the words, for a second question, which weighs less.
    pub fn in_a_row(mut self) -> Self {
        self.row = true;
        self
    }
}

impl RenderOnce for ChoiceTile {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, act) = (&look.color, &look.density, self.act);
        let (ground, line, icon) = if self.selected {
            (c.accent_subtle, c.accent_default, c.text_link)
        } else {
            (c.surface_raised, c.line_subtle, c.text_secondary)
        };
        div()
            .id(self.id)
            .debug_selector(|| self.label.to_string())
            .flex()
            .flex_1()
            .min_w_0()
            .items_center()
            .rounded(look.radius.overlay)
            .border(look.border.focus)
            .border_color(line)
            .bg(ground)
            .text_color(c.text_primary)
            .cursor_pointer()
            .tab_index(0)
            .map(|s| {
                if self.row {
                    s.gap(d.stack_gap).px(d.panel_padding).py(d.inset_wide)
                } else {
                    s.flex_col().gap(d.row_gap).px(d.inset).py(d.card_padding).text_center()
                }
            })
            .when(!self.selected, |s| s.hover(|s| s.bg(c.surface_hover)))
            .focus_visible(|s| s.border_color(c.line_focus))
            .child(self.icon.draw(if self.row { d.icon_lg } else { d.icon_xl }, icon))
            .child(
                div()
                    .flex()
                    .flex_col()
                    .min_w_0()
                    .child(div().truncate().text(&look.text.label_14_strong).child(self.label))
                    .child(div().truncate().text(&look.text.label_12).text_color(c.text_secondary).child(self.detail)),
            )
            .on_click(move |_: &ClickEvent, window, cx| act(window, cx))
    }
}

/// Ground, line and words of a chip.
fn chip_colors(on: bool, look: &Look) -> (Hsla, Hsla, Hsla) {
    let c = &look.color;
    if on {
        (c.accent_subtle, c.accent_default, c.text_primary)
    } else {
        (gpui_kit::transparent_black(), c.line_strong, c.text_secondary)
    }
}

/// A small choice that is on or off by itself, such as what a recording takes with it; several stand in one row.
#[derive(IntoElement)]
pub struct Chip {
    id: ElementId,
    icon: Option<Icon>,
    label: SharedString,
    on: bool,
    change: Change<bool>,
}

impl Chip {
    /// `change` is told whether it is on after the press.
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        on: bool,
        change: impl Fn(&bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self { id: id.into(), icon: None, label: label.into(), on, change: Rc::new(change) }
    }

    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
}

impl RenderOnce for Chip {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let (ground, line, words) = chip_colors(self.on, &look);
        let (on, change) = (self.on, self.change);
        div()
            .id(self.id)
            .debug_selector(|| self.label.to_string())
            .flex()
            .flex_none()
            .items_center()
            .gap(d.inline_gap)
            .h(d.control_sm)
            .px(d.inset_wide)
            .rounded(look.radius.control)
            .border(look.border.default)
            .border_color(line)
            .bg(ground)
            .text(&look.text.label_13)
            .text_color(words)
            .whitespace_nowrap()
            .cursor_pointer()
            .tab_index(0)
            .when(!on, |s| s.hover(|s| s.bg(c.surface_active.opacity(look.opacity.wash))))
            .focus_visible(|s| s.border_color(c.line_focus))
            .children(self.icon.map(|icon| icon.draw(d.icon, words)))
            .child(self.label)
            .on_click(move |_: &ClickEvent, window, cx| change(&!on, window, cx))
    }
}

/// One choice of a few, each a chip, for sets that are too uneven or too long for a `Segmented`.
#[derive(IntoElement)]
pub struct ChipGroup {
    id: SharedString,
    options: Vec<SharedString>,
    chosen: Option<usize>,
    change: Change<usize>,
}

impl ChipGroup {
    /// `chosen` is a place, or `None` while none of them is.
    pub fn new(
        id: impl Into<SharedString>,
        options: impl IntoIterator<Item = impl Into<SharedString>>,
        chosen: impl Into<Option<usize>>,
        change: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        let options = options.into_iter().map(Into::into).collect();
        Self { id: id.into(), options, chosen: chosen.into(), change: Rc::new(change) }
    }
}

impl RenderOnce for ChipGroup {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let gap = Look::of(cx).density.inline_gap;
        div().flex().flex_wrap().items_center().gap(gap).children(self.options.into_iter().enumerate().map(
            |(i, label)| {
                let (id, change) = (SharedString::from(format!("{}-{i}", self.id)), self.change.clone());
                Chip::new(id, label, self.chosen == Some(i), move |_, window, cx| change(&i, window, cx))
            },
        ))
    }
}

/// Where something stands in the picture, picked on a small screen of nine places, counted row by row from the upper
/// left.
#[derive(IntoElement)]
pub struct PlacePicker {
    id: SharedString,
    chosen: usize,
    change: Change<usize>,
}

impl PlacePicker {
    pub fn new(
        id: impl Into<SharedString>,
        chosen: usize,
        change: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self { id: id.into(), chosen, change: Rc::new(change) }
    }
}

impl RenderOnce for PlacePicker {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let place = |i: usize| {
            let change = self.change.clone();
            let on = i == self.chosen;
            div()
                .id(ElementId::from(SharedString::from(format!("{}-{i}", self.id))))
                .debug_selector(|| format!("{}-{i}", self.id))
                .flex_1()
                .rounded(look.radius.control)
                .bg(if on { c.accent_default } else { c.surface_active })
                .cursor_pointer()
                .tab_index(0)
                .when(!on, |s| s.hover(|s| s.bg(c.line_input)))
                .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                .on_click(move |_: &ClickEvent, window, cx| change(&i, window, cx))
        };
        div()
            .flex()
            .flex_col()
            .w_full()
            .aspect_ratio(RATIO.screen_ratio)
            .gap(d.inline_gap)
            .p(d.inset)
            .rounded(look.radius.card)
            .bg(c.surface_sunken)
            .children([0, 3, 6].map(|row| {
                div().flex().flex_1().gap(d.inline_gap).children([0, 1, 2].map(|column| place(row + column)))
            }))
    }
}
