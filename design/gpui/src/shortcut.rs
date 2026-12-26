//! What can be done with the keys and the mouse.

use gpui_kit::{
    AnyElement, App, IntoElement, ParentElement, RenderOnce, SharedString, Styled, Window, div, prelude::FluentBuilder,
};

use super::{Look, Styling};

/// One key, as the keyboard shows it.
#[derive(IntoElement)]
pub struct Kbd(pub SharedString);

impl RenderOnce for Kbd {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        div()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .h(d.icon_lg)
            .min_w(d.icon_lg)
            .px(d.inset_tight)
            .rounded(look.radius.control)
            .border(look.border.default)
            .border_color(c.line_subtle)
            .bg(c.surface_ground)
            .text(&look.text.label_12)
            .text_color(c.text_secondary)
            .child(self.0)
    }
}

/// Shortcuts that belong together under one title.
#[derive(IntoElement)]
pub struct ShortcutList {
    title: SharedString,
    action: Option<AnyElement>,
    rows: Vec<ShortcutRow>,
}

impl ShortcutList {
    pub fn new(title: impl Into<SharedString>, rows: impl IntoIterator<Item = ShortcutRow>) -> Self {
        Self { title: title.into(), action: None, rows: rows.into_iter().collect() }
    }

    /// Stands beside the title, such as the way to where the keys are set.
    pub fn action(mut self, action: impl IntoElement) -> Self {
        self.action = Some(action.into_any_element());
        self
    }
}

impl RenderOnce for ShortcutList {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        div()
            .flex()
            .flex_col()
            .flex_none()
            .gap(d.row_gap)
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_between()
                    .gap(d.row_gap)
                    .child(div().text(&look.text.label_13_strong).text_color(c.text_primary).child(self.title))
                    .children(self.action),
            )
            .child(
                div()
                    .flex()
                    .flex_col()
                    .overflow_hidden()
                    .rounded(look.radius.card)
                    .border(look.border.default)
                    .border_color(c.line_subtle)
                    .children(self.rows.into_iter().enumerate().map(|(i, row)| ShortcutRow { first: i == 0, ..row })),
            )
    }
}

/// What can be done, and how. A row without keys and without a gesture names something to know about.
#[derive(IntoElement)]
pub struct ShortcutRow {
    label: SharedString,
    detail: Option<SharedString>,
    keys: Vec<Vec<SharedString>>,
    gesture: Option<SharedString>,
    unset: Option<SharedString>,
    warning: Option<SharedString>,
    first: bool,
}

impl ShortcutRow {
    pub fn new(label: impl Into<SharedString>) -> Self {
        let label = label.into();
        Self { label, detail: None, keys: Vec::new(), gesture: None, unset: None, warning: None, first: false }
    }

    /// What it does, under its name.
    pub fn detail(mut self, detail: impl Into<SharedString>) -> Self {
        self.detail = Some(detail.into());
        self
    }

    /// Keys held together. Called again, it adds another way.
    pub fn keys(mut self, keys: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.keys.push(keys.into_iter().map(Into::into).collect());
        self
    }

    /// A way with the mouse, in words.
    pub fn gesture(mut self, gesture: impl Into<SharedString>) -> Self {
        self.gesture = Some(gesture.into());
        self
    }

    /// It has no keys now; `words` say so.
    pub fn unset(mut self, words: impl Into<SharedString>) -> Self {
        self.unset = Some(words.into());
        self
    }

    /// Its keys do not work; `words` say why.
    pub fn warning(mut self, words: impl Into<SharedString>) -> Self {
        self.warning = Some(words.into());
        self
    }
}

impl RenderOnce for ShortcutRow {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let spoken = self.gesture.is_some();
        let ways = self.keys.into_iter().enumerate().map(|(i, way)| {
            div()
                .flex()
                .items_center()
                .gap(d.inline_gap)
                .when(i > 0 || spoken, |s| s.child(div().mr(d.inline_gap).text_color(c.text_tertiary).child("/")))
                .children(way.into_iter().map(Kbd))
        });
        div()
            .flex()
            .items_center()
            .gap(d.stack_gap)
            .min_h(d.control_height)
            .px(d.inset_wide)
            .py(d.inset_tight)
            .when(!self.first, |s| s.border_t(look.border.default).border_color(c.line_subtle))
            .text(&look.text.copy_13)
            .child(
                div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_w_0()
                    .child(div().text_color(c.text_primary).child(self.label))
                    .children(self.detail.map(|text| div().text_color(c.text_secondary).child(text)))
                    .children(self.warning.map(|text| div().text_color(c.status_warning_fg).child(text))),
            )
            .child(
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .gap(d.row_gap)
                    .text_color(c.text_secondary)
                    .children(self.gesture)
                    .children(ways)
                    .children(self.unset.map(|text| div().text_color(c.text_tertiary).child(text))),
            )
    }
}
