//! What changes a mark on a picture: its handles, and the size it is drawn with.

use std::rc::Rc;

use gpui_kit::{
    App, Bounds, ClickEvent, ElementId, InteractiveElement, IntoElement, MouseButton, MouseDownEvent, ParentElement,
    PathBuilder, Pixels, Point, RenderOnce, SharedString, StatefulInteractiveElement, Styled, Window, canvas, div,
    point, prelude::FluentBuilder, px,
};

use super::{Change, Icon, Look, Styling};

/// Where a drag of a handle goes.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Way {
    /// Along the slant from the upper left to the lower right.
    Down,
    /// Along the other slant.
    Up,
    Vertical,
    Sideways,
    Turn,
    Free,
}

/// How far outside the corner of a mark the handle that turns it stands, across and up.
const TURN_REACH: Pixels = px(16.0);
/// The sides of a mark that still have room for a handle in their middle, and for one at each corner.
const MIDDLE_ROOM: Pixels = px(48.0);
const CORNER_ROOM: Pixels = px(24.0);
/// Counted among the handles, the corner that a very small mark keeps.
const LAST_CORNER: usize = 3;

/// Which handle was taken hold of, and the press that did it.
pub struct Grab {
    /// Counted as the constructor of the handles says.
    pub handle: usize,
    pub press: MouseDownEvent,
}

/// A line shown while a mark is dragged and stands in line with another one, in the pixels of the container.
#[derive(Debug, Clone, Copy)]
pub enum Guide {
    /// Upright, so far from the left.
    Upright(Pixels),
    /// Level, so far from the top.
    Level(Pixels),
}

/// Around the mark that is chosen on a picture, in the pixels of its container. The app draws the mark and follows the
/// mouse until it is let go; the mark itself is moved by its body. Each handle is easier to hit than it looks, but takes
/// at most a third of the shorter side, and a small mark has fewer of them.
#[derive(IntoElement)]
pub struct MarkHandles {
    id: SharedString,
    outline: Option<Bounds<Pixels>>,
    handles: Vec<(Point<Pixels>, Way)>,
    turned: f32,
    moving: bool,
    guides: Vec<Guide>,
    grab: Change<Grab>,
}

fn corners(b: Bounds<Pixels>) -> Vec<(Point<Pixels>, Way)> {
    vec![(b.origin, Way::Down), (b.top_right(), Way::Up), (b.bottom_left(), Way::Up), (b.bottom_right(), Way::Down)]
}

impl MarkHandles {
    /// The four corners, for a mark whose size changes as a whole, such as words: upper left, upper right, lower left,
    /// lower right.
    pub fn corners(
        id: impl Into<SharedString>,
        bounds: Bounds<Pixels>,
        grab: impl Fn(&Grab, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            outline: Some(bounds),
            handles: corners(bounds),
            turned: 0.0,
            moving: false,
            guides: Vec::new(),
            grab: Rc::new(grab),
        }
    }

    /// The four corners, and then the middle of the upper, left, right and lower side.
    pub fn sides(
        id: impl Into<SharedString>,
        bounds: Bounds<Pixels>,
        grab: impl Fn(&Grab, &mut Window, &mut App) + 'static,
    ) -> Self {
        let (middle, mut handles) = (bounds.center(), corners(bounds));
        handles.extend([
            (point(middle.x, bounds.top()), Way::Vertical),
            (point(bounds.left(), middle.y), Way::Sideways),
            (point(bounds.right(), middle.y), Way::Sideways),
            (point(middle.x, bounds.bottom()), Way::Vertical),
        ]);
        Self {
            id: id.into(),
            outline: Some(bounds),
            handles,
            turned: 0.0,
            moving: false,
            guides: Vec::new(),
            grab: Rc::new(grab),
        }
    }

    /// The two ends of a line or an arrow.
    pub fn ends(
        id: impl Into<SharedString>,
        from: Point<Pixels>,
        to: Point<Pixels>,
        grab: impl Fn(&Grab, &mut Window, &mut App) + 'static,
    ) -> Self {
        let handles = vec![(from, Way::Free), (to, Way::Free)];
        Self {
            id: id.into(),
            outline: None,
            handles,
            turned: 0.0,
            moving: false,
            guides: Vec::new(),
            grab: Rc::new(grab),
        }
    }
}

impl MarkHandles {
    /// One more handle, outside the upper right corner, that turns the mark; it is counted last. The app turns by how far
    /// the pointer went around the middle since the press.
    pub fn turning(mut self) -> Self {
        if let Some(b) = self.outline {
            self.handles.push((point(b.right() + TURN_REACH, b.top() - TURN_REACH), Way::Turn));
        }
        self
    }

    /// One more handle, on the line itself, that bends it; it is counted last.
    pub fn bending(mut self, at: Point<Pixels>) -> Self {
        self.handles.push((at, Way::Free));
        self
    }

    /// How far the mark is turned around its middle, in degrees; the bounds are given as if it were not.
    pub fn turned(mut self, degrees: f32) -> Self {
        self.turned = degrees;
        self
    }

    /// It is being drawn, moved or resized: only its outline is left, and nothing stands in the way of seeing it.
    pub fn moving(mut self, moving: bool) -> Self {
        self.moving = moving;
        self
    }

    pub fn guides(mut self, guides: impl IntoIterator<Item = Guide>) -> Self {
        self.guides = guides.into_iter().collect();
        self
    }
}

/// How far around it a handle is hit, and how far outside of its place it stands; nothing where there is no room.
fn stands(way: Way, index: usize, outline: Option<Bounds<Pixels>>, most: Pixels) -> Option<(Pixels, Pixels)> {
    let Some(size) = outline.map(|b| b.size).filter(|_| !matches!(way, Way::Turn | Way::Free)) else {
        return Some((most, Pixels::ZERO));
    };
    let short = size.width.min(size.height);
    if short < CORNER_ROOM {
        return (index == LAST_CORNER).then_some((TURN_REACH, TURN_REACH / 2.0));
    }
    let crowded =
        (way == Way::Vertical && size.width < MIDDLE_ROOM) || (way == Way::Sideways && size.height < MIDDLE_ROOM);
    (!crowded).then_some((most.min(short / 3.0), Pixels::ZERO))
}

/// `at`, turned around `middle`.
fn turn(at: Point<Pixels>, middle: Point<Pixels>, degrees: f32) -> Point<Pixels> {
    let (sin, cos) = degrees.to_radians().sin_cos();
    let (x, y) = (at.x - middle.x, at.y - middle.y);
    point(middle.x + x * cos - y * sin, middle.y + x * sin + y * cos)
}

impl RenderOnce for MarkHandles {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, outline) = (&look.color, &look.density, self.outline);
        let (turned, middle) = (self.turned, self.outline.map_or_else(Point::default, |b| b.center()));
        div()
            .absolute()
            .top_0()
            .left_0()
            .size_full()
            .children(self.guides.into_iter().map(|guide| {
                let line = div().absolute().bg(c.status_warning_fg);
                match guide {
                    Guide::Upright(x) => line.top_0().h_full().left(x).w(look.border.default),
                    Guide::Level(y) => line.left_0().w_full().top(y).h(look.border.default),
                }
            }))
            .children(self.outline.map(|b| {
                let (wide, color) = (look.border.default, c.accent_default);
                let ring =
                    [b.origin, b.top_right(), b.bottom_right(), b.bottom_left()].map(|at| turn(at, middle, turned));
                canvas(
                    |_, _, _| {},
                    move |place, (), window, _| {
                        let mut path = PathBuilder::stroke(wide);
                        path.move_to(place.origin + ring[0]);
                        for at in [ring[1], ring[2], ring[3], ring[0]] {
                            path.line_to(place.origin + at);
                        }
                        if let Ok(path) = path.build() {
                            window.paint_path(path, color);
                        }
                    },
                )
                .absolute()
                .top_0()
                .left_0()
                .size_full()
            }))
            .children(self.handles.into_iter().enumerate().filter(|_| !self.moving).filter_map(|(i, (at, way))| {
                let (reach, out) = stands(way, i, outline, d.control_xs)?;
                let at = turn(point(at.x + out, at.y + out), middle, turned);
                let (grab, name) = (self.grab.clone(), SharedString::from(format!("{}-{i}", self.id)));
                let dot = div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .rounded(look.radius.pill)
                    .border(look.border.default)
                    .border_color(c.accent_default)
                    .bg(c.surface_ground)
                    .group_hover(name.clone(), |s| s.bg(c.accent_default));
                let handle = div()
                    .id(ElementId::from(name.clone()))
                    .debug_selector(|| name.to_string())
                    .group(name)
                    .absolute()
                    .left(at.x - reach / 2.0)
                    .top(at.y - reach / 2.0)
                    .size(reach)
                    .occlude()
                    .flex()
                    .items_center()
                    .justify_center()
                    .map(|s| match way {
                        Way::Down => s.cursor_nwse_resize(),
                        Way::Up => s.cursor_nesw_resize(),
                        Way::Vertical => s.cursor_ns_resize(),
                        Way::Sideways => s.cursor_ew_resize(),
                        Way::Turn => s.cursor_grab(),
                        Way::Free => s.cursor_crosshair(),
                    })
                    .child(if way == Way::Turn {
                        dot.size(d.icon).child(Icon::RotateCw.draw(d.inset, c.text_link))
                    } else {
                        dot.size(d.inset)
                    })
                    .on_mouse_down(MouseButton::Left, move |press, window, cx| {
                        cx.stop_propagation();
                        grab(&Grab { handle: i, press: press.clone() }, window, cx);
                    });
                Some(handle)
            }))
    }
}

/// What a `SizePicker` shows.
enum Sizes {
    /// Lines of these thicknesses, which are the app's own.
    Lines(Vec<Pixels>),
    /// So many letters, each larger than the one before.
    Words(usize),
}

/// One size of a few, each shown as it is: a line as thick as it draws, or a letter that grows. It stands in a
/// `Toolbar`.
#[derive(IntoElement)]
pub struct SizePicker {
    id: SharedString,
    sizes: Sizes,
    chosen: usize,
    change: Change<usize>,
}

impl SizePicker {
    pub fn lines(
        id: impl Into<SharedString>,
        lines: impl IntoIterator<Item = Pixels>,
        chosen: usize,
        change: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self { id: id.into(), sizes: Sizes::Lines(lines.into_iter().collect()), chosen, change: Rc::new(change) }
    }

    /// Up to four sizes of words.
    pub fn words(
        id: impl Into<SharedString>,
        count: usize,
        chosen: usize,
        change: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self { id: id.into(), sizes: Sizes::Words(count), chosen, change: Rc::new(change) }
    }
}

impl RenderOnce for SizePicker {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let letters = [&look.text.label_12, &look.text.label_14, &look.text.heading_16, &look.text.heading_20];
        let shown: Vec<_> = match self.sizes {
            Sizes::Lines(lines) => lines.into_iter().map(Some).collect(),
            Sizes::Words(count) => vec![None; count.min(letters.len())],
        };
        div().flex().flex_none().items_center().gap(d.inline_gap).children(shown.into_iter().enumerate().map(
            |(i, line)| {
                let (on, change) = (i == self.chosen, self.change.clone());
                let color = if on { c.text_link } else { c.text_secondary };
                div()
                    .id(ElementId::from(SharedString::from(format!("{}-{i}", self.id))))
                    .debug_selector(|| format!("{}-{i}", self.id))
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .size(d.control_sm)
                    .rounded(look.radius.control)
                    .text_color(color)
                    .cursor_pointer()
                    .tab_index(0)
                    .map(|s| {
                        if on {
                            s.bg(c.surface_active)
                        } else {
                            s.hover(|s| s.bg(c.surface_active.opacity(look.opacity.wash)))
                        }
                    })
                    .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                    .child(match line {
                        Some(line) => div().w(d.icon).h(line).rounded(look.radius.pill).bg(color),
                        None => div().text(letters[i]).child("A"),
                    })
                    .on_click(move |_: &ClickEvent, window, cx| change(&i, window, cx))
            },
        ))
    }
}
