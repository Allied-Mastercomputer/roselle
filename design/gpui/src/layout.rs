//! How several things stand on a sheet.

use std::rc::Rc;

use gpui_kit::{
    App, ClickEvent, ElementId, InteractiveElement, IntoElement, ParentElement, RenderOnce, SharedString,
    StatefulInteractiveElement, Styled, Window, div, prelude::FluentBuilder, relative,
};

use am_tokens::window::RATIO;

use super::{Change, Look};

/// One way things stand on a sheet.
pub struct LayoutOption {
    pub label: SharedString,
    /// Where each thing stands: left, top, width and height, as parts of the sheet from 0 to 1.
    pub cells: Vec<[f32; 4]>,
}

/// One way of a few to arrange things, each shown as a small sheet of what it does.
#[derive(IntoElement)]
pub struct LayoutPicker {
    id: SharedString,
    options: Vec<LayoutOption>,
    chosen: usize,
    change: Change<usize>,
}

impl LayoutPicker {
    pub fn new(
        id: impl Into<SharedString>,
        options: impl IntoIterator<Item = LayoutOption>,
        chosen: usize,
        change: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self { id: id.into(), options: options.into_iter().collect(), chosen, change: Rc::new(change) }
    }
}

impl RenderOnce for LayoutPicker {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        div().grid().grid_cols(4).gap(d.row_gap).children(self.options.into_iter().enumerate().map(|(i, option)| {
            let (on, change) = (i == self.chosen, self.change.clone());
            div()
                .id(ElementId::from(SharedString::from(format!("{}-{i}", self.id))))
                .debug_selector(|| option.label.to_string())
                .relative()
                .aspect_ratio(RATIO.media_ratio)
                .rounded(look.radius.control)
                .border(look.border.default)
                .border_color(if on { c.accent_default } else { c.line_input })
                .bg(c.surface_sunken)
                .cursor_pointer()
                .tab_index(0)
                .when(!on, |s| s.hover(|s| s.border_color(c.line_strong)))
                .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                .children(option.cells.into_iter().map(|[left, top, width, height]| {
                    div()
                        .absolute()
                        .left(relative(left))
                        .top(relative(top))
                        .w(relative(width))
                        .h(relative(height))
                        .rounded(look.radius.check)
                        .border(look.border.default)
                        .border_color(c.surface_sunken)
                        .bg(if on { c.accent_default } else { c.line_input })
                }))
                .on_click(move |_: &ClickEvent, window, cx| change(&i, window, cx))
        }))
    }
}
