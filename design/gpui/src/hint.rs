//! What a control is called and which keys do the same, shown while it is pointed at.

use std::cell::Cell;
use std::rc::Rc;

use gpui_kit::component::tooltip::Tooltip;
use gpui_kit::{
    Anchor, AnyElement, AnyView, App, AppContext, Bounds, Context, Div, Entity, InteractiveElement, IntoElement,
    ParentElement, Pixels, Point, Render, RenderOnce, SharedString, Stateful, StatefulInteractiveElement, Styled,
    Window, anchored, canvas, div, point,
};

use super::{Kbd, Look, Styling, shadows};

/// The side of a control where its hint stands, for a control whose other sides are taken, as in an upright bar.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum HintSide {
    Above,
    Below,
    Left,
    Right,
}

impl HintSide {
    /// The middle of this side of `control`, and the side of the hint that touches it.
    fn of(self, control: Bounds<Pixels>) -> (Point<Pixels>, Anchor) {
        let middle = control.center();
        match self {
            Self::Above => (point(middle.x, control.top()), Anchor::BottomCenter),
            Self::Below => (point(middle.x, control.bottom()), Anchor::TopCenter),
            Self::Left => (point(control.left(), middle.y), Anchor::RightCenter),
            Self::Right => (point(control.right(), middle.y), Anchor::LeftCenter),
        }
    }
}

/// A hint beside its control, wherever the pointer is on it.
struct Beside {
    hint: AnyView,
    at: Point<Pixels>,
    touches: Anchor,
}

impl Render for Beside {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        anchored().position(self.at).anchor(self.touches).snap_to_window().child(self.hint.clone())
    }
}

/// Gives a control its hint: at the pointer, or on a side of its own.
pub(crate) fn hinted(
    control: Stateful<Div>,
    told: Option<(SharedString, Vec<SharedString>)>,
    side: Option<HintSide>,
) -> Stateful<Div> {
    let Some((name, keys)) = told else { return control };
    let hint = hint(name, keys);
    let Some(side) = side else { return control.tooltip(hint) };
    let place = Rc::new(Cell::new(Bounds::default()));
    let seen = place.clone();
    let measure = canvas(move |bounds, _, _| seen.set(bounds), |_, (), _, _| {});
    control.relative().child(measure.absolute().top_0().left_0().size_full()).tooltip(move |window, cx| {
        let (at, touches) = side.of(place.get());
        let hint = hint(window, cx);
        cx.new(|_| Beside { hint, at, touches }).into()
    })
}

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

/// Lies under a line of `text` and tells `cut` whether the line is wider than its place.
pub(crate) fn tells_a_cut(text: SharedString, cut: Entity<bool>) -> impl IntoElement {
    canvas(
        move |bounds, window, cx| {
            let style = window.text_style();
            let (size, run) = (style.font_size.to_pixels(window.rem_size()), style.to_run(text.len()));
            let now = window.text_system().shape_line(text, size, &[run], None).width() > bounds.size.width;
            if now != *cut.read(cx) {
                cut.update(cx, |cut, cx| {
                    *cut = now;
                    cx.notify();
                });
            }
        },
        |_, (), _, _| {},
    )
    .absolute()
    .top_0()
    .left_0()
    .size_full()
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
