//! A raised surface for what belongs together.

use gpui_kit::{
    AnyElement, App, IntoElement, ParentElement, RenderOnce, SharedString, Styled, Window, div, prelude::FluentBuilder,
};

use super::{Look, Styling, shadows};

/// What belongs together, on a surface a little above its ground: a title with something at its end, a line about it, what
/// the app puts below, and a row of buttons. It is as wide as the place it stands in.
#[derive(IntoElement)]
pub struct Card {
    title: SharedString,
    large: bool,
    aside: Option<AnyElement>,
    detail: Option<SharedString>,
    body: Vec<AnyElement>,
    actions: Vec<AnyElement>,
}

impl Card {
    pub fn new(title: impl Into<SharedString>) -> Self {
        Self { title: title.into(), large: false, aside: None, detail: None, body: Vec::new(), actions: Vec::new() }
    }

    /// With a larger title, for the one card a window is about.
    pub fn large(mut self) -> Self {
        self.large = true;
        self
    }

    /// Stands at the end of the title, such as a `Badge` with its state.
    pub fn aside(mut self, aside: impl IntoElement) -> Self {
        self.aside = Some(aside.into_any_element());
        self
    }

    pub fn detail(mut self, detail: impl Into<SharedString>) -> Self {
        self.detail = Some(detail.into());
        self
    }

    pub fn action(mut self, action: impl IntoElement) -> Self {
        self.actions.push(action.into_any_element());
        self
    }
}

impl ParentElement for Card {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.body.extend(elements);
    }
}

impl RenderOnce for Card {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let title = if self.large { &look.text.heading_20 } else { &look.text.heading_16 };
        div()
            .flex()
            .flex_col()
            .w_full()
            .gap(d.row_gap)
            .p(d.card_padding)
            .rounded(look.radius.card)
            .bg(c.surface_ground)
            .shadow(shadows(look.elevation.card))
            .text_color(c.text_primary)
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(d.row_gap)
                    .child(div().flex_1().min_w_0().truncate().text(title).child(self.title))
                    .children(self.aside),
            )
            .children(
                self.detail.map(|detail| div().text(&look.text.copy_13).text_color(c.text_secondary).child(detail)),
            )
            .children(self.body)
            .when(!self.actions.is_empty(), |s| {
                s.child(div().flex().flex_wrap().items_center().gap(d.inline_gap).children(self.actions))
            })
    }
}
