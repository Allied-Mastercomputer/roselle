//! Controls that hold a value: one of a few, on or off, a colour.

use std::rc::Rc;

use gpui_kit::{
    App, ClickEvent, Div, ElementId, Hsla, InteractiveElement, IntoElement, MouseButton, ParentElement, RenderOnce,
    SharedString, Stateful, StatefulInteractiveElement, Styled, Window, anchored, deferred, div,
    prelude::FluentBuilder,
};

use super::hint::hint;
use super::{Act, Change, Icon, Look, Styling, found_by, shadows};

/// One of a few, all in sight.
#[derive(IntoElement)]
pub struct Segmented {
    id: SharedString,
    options: Vec<(Option<Icon>, SharedString)>,
    chosen: Option<usize>,
    fill: bool,
    disabled: bool,
    change: Change<usize>,
}

impl Segmented {
    /// `chosen` is a place, or `None` while none of them is.
    pub fn new(
        id: impl Into<SharedString>,
        options: impl IntoIterator<Item = impl Into<SharedString>>,
        chosen: impl Into<Option<usize>>,
        change: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        let options = options.into_iter().map(|label| (None, label.into())).collect();
        Self { id: id.into(), options, chosen: chosen.into(), fill: false, disabled: false, change: Rc::new(change) }
    }

    /// Each shows only its icon; its name is told while it is pointed at.
    pub fn icons(
        id: impl Into<SharedString>,
        options: impl IntoIterator<Item = (Icon, impl Into<SharedString>)>,
        chosen: impl Into<Option<usize>>,
        change: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        let options = options.into_iter().map(|(icon, label)| (Some(icon), label.into())).collect();
        Self { id: id.into(), options, chosen: chosen.into(), fill: false, disabled: false, change: Rc::new(change) }
    }

    /// Takes the whole width, in equal parts.
    pub fn fill(mut self) -> Self {
        self.fill = true;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

impl RenderOnce for Segmented {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        div()
            .flex()
            .items_center()
            .gap(look.border.default)
            .p(d.inset_tight)
            .rounded(look.radius.control_lg)
            .bg(c.surface_sunken)
            .shadow(shadows(look.elevation.base))
            .when(self.fill, Styled::w_full)
            .when(self.disabled, |s| s.opacity(look.opacity.disabled))
            .children(self.options.into_iter().enumerate().map(|(i, (icon, label))| {
                let (on, change) = (self.chosen == Some(i), self.change.clone());
                let words = if on { c.text_primary } else { c.text_secondary };
                div()
                    .id(ElementId::from(SharedString::from(format!("{}-{i}", self.id))))
                    .debug_selector(|| found_by(&label, self.disabled))
                    .flex()
                    .items_center()
                    .justify_center()
                    .h(d.control_sm)
                    .rounded(look.radius.control)
                    .text(&look.text.label_13)
                    .whitespace_nowrap()
                    .text_color(words)
                    .map(|s| if self.fill { s.flex_1().min_w_0().px(d.inset) } else { s.px(d.control_padding) })
                    .when(on, |s| s.bg(c.surface_ground).shadow(shadows(look.elevation.small)))
                    .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                    .map(|s| match icon {
                        Some(icon) => s.child(icon.draw(d.icon, words)).tooltip(hint(label, Vec::new())),
                        None => s.child(label),
                    })
                    .when(!self.disabled, |s| {
                        s.cursor_pointer()
                            .tab_index(0)
                            .hover(|s| s.text_color(c.text_primary))
                            .on_click(move |_: &ClickEvent, window, cx| change(&i, window, cx))
                    })
            }))
    }
}

/// On or off, at once.
#[derive(IntoElement)]
pub struct Switch {
    id: ElementId,
    on: bool,
    disabled: bool,
    change: Change<bool>,
}

impl Switch {
    pub fn new(id: impl Into<ElementId>, on: bool, change: impl Fn(&bool, &mut Window, &mut App) + 'static) -> Self {
        Self { id: id.into(), on, disabled: false, change: Rc::new(change) }
    }

    /// It cannot be turned now.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

impl RenderOnce for Switch {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, on, change) = (&look.color, &look.density, self.on, self.change);
        div()
            .debug_selector(|| found_by(&self.id.to_string(), self.disabled))
            .id(self.id)
            .flex()
            .flex_none()
            .items_center()
            .w(d.control_height)
            .h(d.icon_lg)
            .p(look.border.focus)
            .rounded(look.radius.pill)
            .bg(if on { c.accent_default } else { c.surface_active })
            .when(on, Styled::justify_end)
            .child(
                div().size(d.icon).rounded(look.radius.pill).bg(c.surface_ground).shadow(shadows(look.elevation.small)),
            )
            .map(|s| {
                if self.disabled {
                    return s.opacity(look.opacity.disabled);
                }
                s.cursor_pointer()
                    .tab_index(0)
                    .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                    .on_click(move |_: &ClickEvent, window, cx| change(&!on, window, cx))
            })
    }
}

/// Yes or no, as part of what is done next. The label belongs to it.
#[derive(IntoElement)]
pub struct Checkbox {
    id: ElementId,
    label: SharedString,
    on: bool,
    change: Change<bool>,
}

impl Checkbox {
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        on: bool,
        change: impl Fn(&bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self { id: id.into(), label: label.into(), on, change: Rc::new(change) }
    }
}

impl RenderOnce for Checkbox {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, on, change) = (&look.color, &look.density, self.on, self.change);
        div()
            .id(self.id)
            .debug_selector(|| self.label.to_string())
            .flex()
            .flex_none()
            .items_center()
            .gap(d.row_gap)
            .whitespace_nowrap()
            .cursor_pointer()
            .tab_index(0)
            .text(&look.text.copy_13)
            .text_color(c.text_primary)
            .child(
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .size(d.icon)
                    .rounded(look.radius.check)
                    .border(look.border.default)
                    .border_color(if on { c.text_primary } else { c.line_input })
                    .when(on, |s| s.bg(c.text_primary).child(Icon::Check.draw(d.icon_sm, c.text_inverse))),
            )
            .child(self.label)
            .on_click(move |_: &ClickEvent, window, cx| change(&!on, window, cx))
    }
}

/// The mark of one choice in a list of a few, at the end of its `OptionRow`.
#[derive(IntoElement)]
pub struct Radio {
    id: ElementId,
    on: bool,
    disabled: bool,
    act: Act,
}

impl Radio {
    pub fn new(id: impl Into<ElementId>, on: bool, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        Self { id: id.into(), on, disabled: false, act: Rc::new(act) }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

impl RenderOnce for Radio {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, act) = (&look.color, &look.density, self.act);
        div()
            .debug_selector(|| found_by(&self.id.to_string(), self.disabled))
            .id(self.id)
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .size(d.icon)
            .rounded(look.radius.pill)
            .border(look.border.default)
            .border_color(if self.on { c.text_primary } else { c.line_input })
            .bg(c.surface_ground)
            .when(self.on, |s| s.child(div().size(d.inset).rounded(look.radius.pill).bg(c.text_primary)))
            .when(self.disabled, |s| s.opacity(look.opacity.disabled))
            .when(!self.disabled, |s| {
                s.cursor_pointer()
                    .tab_index(0)
                    .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                    .on_click(move |_: &ClickEvent, window, cx| act(window, cx))
            })
    }
}

/// What a press of the mouse did to an open menu, so that the click it becomes does not open the menu again.
#[derive(Default)]
struct Press {
    /// The press handled right now shut the menu.
    shut_now: bool,
    /// It was on the field itself.
    shut_here: bool,
}

/// One of several, shown when asked for.
#[derive(IntoElement)]
pub struct Select {
    id: SharedString,
    options: Vec<SharedString>,
    chosen: usize,
    small: bool,
    change: Change<usize>,
}

impl Select {
    pub fn new(
        id: impl Into<SharedString>,
        options: impl IntoIterator<Item = impl Into<SharedString>>,
        chosen: usize,
        change: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            options: options.into_iter().map(Into::into).collect(),
            chosen,
            small: false,
            change: Rc::new(change),
        }
    }

    /// As high as a small button, with smaller words, such as at the end of a row.
    pub fn small(mut self) -> Self {
        self.small = true;
        self
    }
}

impl RenderOnce for Select {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let label = self.options.get(self.chosen).cloned().unwrap_or_default();
        let name = self.id.clone();
        let field = |open: bool| {
            div()
                .id(ElementId::from(SharedString::from(format!("{name}-field"))))
                .debug_selector(|| name.to_string())
                .flex()
                .items_center()
                .justify_between()
                .gap(d.row_gap)
                .w_full()
                .map(|s| {
                    if self.small {
                        s.h(d.control_sm).px(d.control_padding_sm).text(&look.text.copy_13)
                    } else {
                        s.h(d.control_height).px(d.control_padding).text(&look.text.copy_14)
                    }
                })
                .rounded(look.radius.control)
                .border(look.border.default)
                .border_color(if open { c.line_focus } else { c.line_subtle })
                .bg(c.surface_ground)
                .text_color(c.text_primary)
                .cursor_pointer()
                .tab_index(0)
                .hover(|s| s.border_color(c.line_strong))
                .focus_visible(|s| s.border_color(c.line_focus))
                .child(div().flex_1().min_w_0().truncate().child(label))
                .child(Icon::Chevron.draw(d.icon, c.text_tertiary))
        };
        dropdown(&self.id, self.options, Some(self.chosen), &self.change, field, window, cx).w_full()
    }
}

/// A field with a menu of `options` under it, which opens and shuts by a press on the field. `field` is told whether it
/// is open.
pub(super) fn dropdown(
    id: &SharedString,
    options: Vec<SharedString>,
    chosen: Option<usize>,
    change: &Change<usize>,
    field: impl FnOnce(bool) -> Stateful<Div>,
    window: &mut Window,
    cx: &mut App,
) -> Div {
    let look = Look::of(cx);
    let (c, d) = (&look.color, &look.density);
    let open = window.use_keyed_state(ElementId::from(id.clone()), cx, |_, _| false);
    let press =
        window.use_keyed_state(ElementId::from(SharedString::from(format!("{id}-press"))), cx, |_, _| Press::default());
    let shown = *open.read(cx);
    let (flip, away) = (open.clone(), open.clone());
    let (pressed, clicked, left) = (press.clone(), press.clone(), press);
    let field = field(shown)
        .on_mouse_down(MouseButton::Left, move |_, _, cx| {
            pressed.update(cx, |press, _| press.shut_here = press.shut_now);
        })
        .on_click(move |_: &ClickEvent, _, cx| {
            // The press of this click has shut the menu already.
            if clicked.update(cx, |press, _| std::mem::take(&mut press.shut_here)) {
                return;
            }
            flip.update(cx, |open, cx| {
                *open = !*open;
                cx.notify();
            });
        });
    let rows = options.into_iter().enumerate().map(|(i, option)| {
        let (change, shut) = (change.clone(), open.clone());
        div()
            .id(ElementId::from(SharedString::from(format!("{id}-{i}"))))
            .debug_selector(|| option.to_string())
            .flex()
            .items_center()
            .justify_between()
            .gap(d.row_gap)
            .min_h(d.control_height)
            .px(d.inset)
            .rounded(look.radius.control)
            .text(&look.text.copy_14)
            .text_color(c.text_primary)
            .whitespace_nowrap()
            .cursor_pointer()
            .hover(|s| s.bg(c.surface_active))
            .child(option)
            .when(Some(i) == chosen, |row| row.child(Icon::Check.draw(d.icon, c.text_secondary)))
            .on_click(move |_: &ClickEvent, window, cx| {
                shut.update(cx, |open, cx| {
                    *open = false;
                    cx.notify();
                });
                change(&i, window, cx);
            })
    });
    let menu = div()
        .occlude()
        .flex()
        .flex_col()
        .min_w(look.part.menu_min)
        .p(d.inset)
        .mt(d.inset_tight)
        .rounded(look.radius.overlay)
        .bg(c.surface_overlay)
        .shadow(shadows(look.elevation.menu))
        .children(rows)
        .on_mouse_down_out(move |_, _, cx| {
            away.update(cx, |open, cx| {
                *open = false;
                cx.notify();
            });
            left.update(cx, |press, _| press.shut_now = true);
            let after = left.clone();
            cx.defer(move |cx| after.update(cx, |press, _| press.shut_now = false));
        });
    div().child(field).when(shown, |s| s.child(deferred(anchored().snap_to_window().child(menu))))
}

/// One colour of a few. The app hands the colours over: they belong to what it makes, not to the theme.
#[derive(IntoElement)]
pub struct Swatches {
    colors: Vec<(SharedString, Hsla)>,
    chosen: usize,
    change: Change<usize>,
}

impl Swatches {
    pub fn new(
        colors: Vec<(SharedString, Hsla)>,
        chosen: usize,
        change: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self { colors, chosen, change: Rc::new(change) }
    }
}

impl RenderOnce for Swatches {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        div().flex().items_center().gap(d.inline_gap).children(self.colors.into_iter().enumerate().map(
            |(i, (name, color))| {
                let change = self.change.clone();
                div()
                    .id(ElementId::from(SharedString::from(format!("swatch-{name}"))))
                    .debug_selector(|| name.to_string())
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .size(d.control_sm)
                    .rounded(look.radius.pill)
                    .cursor_pointer()
                    .tab_index(0)
                    .border(look.border.focus)
                    .border_color(if i == self.chosen { c.text_primary } else { gpui_kit::transparent_black() })
                    .focus_visible(|s| s.border_color(c.line_focus))
                    .child(
                        div()
                            .size(d.icon_lg)
                            .rounded(look.radius.pill)
                            .border(look.border.default)
                            .border_color(c.line_input)
                            .bg(color),
                    )
                    .on_click(move |_: &ClickEvent, window, cx| change(&i, window, cx))
            },
        ))
    }
}
