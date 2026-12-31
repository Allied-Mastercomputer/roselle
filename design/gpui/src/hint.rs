//! What a control is called and which keys do the same, shown while it is pointed at.

use gpui_kit::component::tooltip::Tooltip;
use gpui_kit::{
    AnyElement, AnyView, App, InteractiveElement, IntoElement, ParentElement, RenderOnce, SharedString,
    StatefulInteractiveElement, Styled, Window, div,
};

use super::{Kbd, Look, Styling, shadows};

/// The name of a control that shows only its icon, and the keys that do the same. `Button` and `ToolButton` have one of
/// their own; this one goes around anything else.
#[derive(IntoElement)]
pub struct Hint {
    name: SharedString,
    keys: Vec<SharedString>,
    control: AnyElement,
}

impl Hint {
    pub fn new(name: impl Into<SharedString>, control: impl IntoElement) -> Self {
        Self { name: name.into(), keys: Vec::new(), control: control.into_any_element() }
    }

    /// Held together, one after the other.
    pub fn keys(mut self, keys: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.keys = keys.into_iter().map(Into::into).collect();
        self
    }
}

impl RenderOnce for Hint {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let id = SharedString::from(format!("hint {}", self.name));
        div().id(id).flex_none().child(self.control).tooltip(hint(self.name, self.keys))
    }
}

/// What `tooltip` of an element is given.
pub fn hint(name: SharedString, keys: Vec<SharedString>) -> impl Fn(&mut Window, &mut App) -> AnyView + 'static {
    move |window, cx| {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let (name, keys, gap, between) = (name.clone(), keys.clone(), d.row_gap, d.inset_tight);
        // a long name takes several lines
        let widest = look.part.field_width;
        Tooltip::element(move |_, _| {
            div()
                .debug_selector(|| format!("tooltip {name}"))
                .flex()
                .items_center()
                .gap(gap)
                .child(div().max_w(widest).child(name.clone()))
                .children((!keys.is_empty()).then(|| div().flex().gap(between).children(keys.iter().cloned().map(Kbd))))
        })
        .bg(c.surface_overlay)
        .border_color(c.line_strong)
        .rounded(look.radius.tooltip)
        .shadow(shadows(look.elevation.tooltip))
        .text(&look.text.label_12)
        .text_color(c.text_primary)
        .build(window, cx)
    }
}
