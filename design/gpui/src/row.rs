//! Rows of settings and switches.

use std::rc::Rc;

use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, InteractiveElement, IntoElement, ParentElement, RenderOnce, SharedString,
    StatefulInteractiveElement, Styled, Window, div, prelude::FluentBuilder,
};

use super::hint::{hint, tells_a_cut};
use super::{Act, Icon, Look, Styling, found_by};

/// What the line under a name is.
#[derive(Clone, Copy, PartialEq, Eq)]
enum Detail {
    Words,
    Warning,
    Path,
}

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
    kind: Detail,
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
            kind: Detail::Words,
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
        self.kind = Detail::Warning;
        self.detail(detail)
    }

    /// The detail is where something is kept: on one line, cut in the middle where it does not fit, and then shown whole
    /// when pointed at.
    pub fn path(mut self, path: impl Into<SharedString>) -> Self {
        self.kind = Detail::Path;
        self.detail(path)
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
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let id = ElementId::from(SharedString::from(format!("row {}", self.label)));
        let cut = window.use_keyed_state((id.clone(), "cut"), cx, |_, _| false);
        let whole = self
            .detail
            .clone()
            .filter(|_| self.kind == Detail::Path && *cut.read(cx))
            .map(|path| hint(path, Vec::new()));
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let detail_color = if self.kind == Detail::Warning { c.status_warning_fg } else { c.text_secondary };
        let name = if self.disabled { c.text_tertiary } else { c.text_primary };
        div()
            .id(id)
            .when_some(whole, StatefulInteractiveElement::tooltip)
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
                    .children(self.detail.map(|text| {
                        let line = div().text(&look.text.copy_13).text_color(detail_color);
                        if self.kind != Detail::Path {
                            return line.child(text);
                        }
                        let line =
                            line.relative().w_full().overflow_hidden().whitespace_nowrap().text_ellipsis_middle();
                        line.child(tells_a_cut(text.clone(), cut)).child(text)
                    })),
            )
            .children(
                self.value
                    .map(|text| div().truncate().text(&look.text.copy_13).text_color(c.text_secondary).child(text)),
            )
            .child(div().flex().flex_none().child(self.control))
    }
}
