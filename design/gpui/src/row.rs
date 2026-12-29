//! Rows of settings and switches.

use std::rc::Rc;

use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, InteractiveElement, IntoElement, ParentElement, RenderOnce, SharedString,
    StatefulInteractiveElement, Styled, Window, div, prelude::FluentBuilder,
};

use super::{Act, Icon, Look, Styling, found_by};

/// Rows in one rounded frame, with a hairline between them.
#[derive(IntoElement)]
pub struct OptionList(Vec<OptionRow>);

impl OptionList {
    pub fn new(rows: impl IntoIterator<Item = OptionRow>) -> Self {
        Self(rows.into_iter().collect())
    }
}

impl RenderOnce for OptionList {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        div()
            .flex()
            .flex_col()
            .flex_none()
            .overflow_hidden()
            .rounded(look.radius.card)
            .border(look.border.default)
            .border_color(look.color.line_subtle)
            .children(self.0.into_iter().enumerate().map(|(i, row)| OptionRow { first: i == 0, ..row }))
    }
}

/// A name, what it is set to, and the control that changes it.
#[derive(IntoElement)]
pub struct OptionRow {
    icon: Option<Icon>,
    label: SharedString,
    detail: Option<SharedString>,
    warning: bool,
    value: Option<SharedString>,
    control: AnyElement,
    first: bool,
    disabled: bool,
    act: Option<Act>,
}

impl OptionRow {
    pub fn new(label: impl Into<SharedString>, control: impl IntoElement) -> Self {
        let control = control.into_any_element();
        Self {
            icon: None,
            label: label.into(),
            detail: None,
            warning: false,
            value: None,
            control,
            first: false,
            disabled: false,
            act: None,
        }
    }

    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }

    pub fn detail(mut self, detail: impl Into<SharedString>) -> Self {
        self.detail = Some(detail.into());
        self
    }

    /// The detail tells of something that does not work.
    pub fn warning(mut self, detail: impl Into<SharedString>) -> Self {
        self.warning = true;
        self.detail(detail)
    }

    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = Some(value.into());
        self
    }

    /// It cannot be chosen now, and its detail says why. The control is disabled by the app.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Pressing anywhere on the row does this, which is what its control does.
    pub fn on_press(mut self, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.act = Some(Rc::new(act));
        self
    }
}

impl RenderOnce for OptionRow {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let detail_color = if self.warning { c.status_warning_fg } else { c.text_secondary };
        let name = if self.disabled { c.text_tertiary } else { c.text_primary };
        let id = ElementId::from(SharedString::from(format!("row {}", self.label)));
        div()
            .id(id)
            .debug_selector(|| found_by(&format!("row {}", self.label), self.disabled))
            .flex()
            .items_center()
            .gap(d.stack_gap)
            .min_h(d.control_lg)
            .px(d.inset_wide)
            .py(d.inset)
            .when(!self.first, |s| s.border_t(look.border.default).border_color(c.line_subtle))
            .when(!self.disabled, |s| {
                s.hover(|s| s.bg(c.surface_hover)).when_some(self.act, |s, act| {
                    s.cursor_pointer().on_click(move |_: &ClickEvent, window, cx| act(window, cx))
                })
            })
            .children(self.icon.map(|icon| icon.draw(d.icon, c.text_secondary)))
            .child(
                div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_w_0()
                    .child(div().truncate().text(&look.text.label_13_strong).text_color(name).child(self.label))
                    .children(
                        self.detail.map(|text| div().text(&look.text.copy_13).text_color(detail_color).child(text)),
                    ),
            )
            .children(
                self.value
                    .map(|text| div().truncate().text(&look.text.copy_13).text_color(c.text_secondary).child(text)),
            )
            .child(div().flex().flex_none().child(self.control))
    }
}
