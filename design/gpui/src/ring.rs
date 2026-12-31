//! The ring of actions around the pointer.

use std::f32::consts::{PI, TAU};
use std::rc::Rc;
use std::time::{Duration, Instant};

use am_tokens::window::MOTION;
use gpui_kit::{
    AnyElement, App, Bounds, Div, ElementId, Hsla, InteractiveElement, IntoElement, KeyDownEvent, MouseMoveEvent,
    ParentElement, PathBuilder, Pixels, Point, RenderOnce, SharedString, StatefulInteractiveElement, Styled, Window,
    canvas, div, point, prelude::FluentBuilder, relative,
};

use super::media::Corner;
use super::{Act, Change, Icon, Look, Styling, found_by, shadows};

/// The edge of the screen half a ring stands on; it opens away from it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RingEdge {
    Left,
    Right,
    Top,
    Bottom,
}

/// How far the pointer goes before a direction counts, as a part of the reach: a short flick is enough.
const STILL: f32 = 0.2;
/// The round of the mark's corners, as a part of the reach.
const CORNER: f32 = 0.07;
/// The mark is never wider than this, in radians, with few actions.
const WIDEST: f32 = 0.95;

/// How a ring is laid out, as parts of its reach: how large the middle is, from and to where the mark runs, how many
/// times the reach the box is wide and high, and where in the box the centre lies.
#[derive(Clone, Copy)]
struct Shape {
    middle: f32,
    from: f32,
    to: f32,
    wide: f32,
    high: f32,
    centre: (f32, f32),
}

impl Shape {
    const fn of(edge: Option<RingEdge>) -> Self {
        let (middle, from, to) = if edge.is_none() { (0.54, 0.575, 0.965) } else { (0.63, 0.66, 0.97) };
        let (wide, high, centre) = match edge {
            None => (2.0, 2.0, (0.5, 0.5)),
            Some(RingEdge::Left) => (1.0, 2.0, (0.0, 0.5)),
            Some(RingEdge::Right) => (1.0, 2.0, (1.0, 0.5)),
            Some(RingEdge::Top) => (2.0, 1.0, (0.5, 0.0)),
            Some(RingEdge::Bottom) => (2.0, 1.0, (0.5, 1.0)),
        };
        Self { middle, from, to, wide, high, centre }
    }

    /// A round part of `part` times the reach, about the centre. Of half a ring the other half lies beyond the edge.
    fn round(self, part: f32) -> Div {
        let (x, y) = self.centre;
        div()
            .absolute()
            .left(relative(x - part / self.wide))
            .top(relative(y - part / self.high))
            .w(relative(part * 2.0 / self.wide))
            .h(relative(part * 2.0 / self.high))
    }
}

fn number(n: usize) -> f32 {
    f32::from(u16::try_from(n).unwrap_or(u16::MAX))
}

/// The direction of an action in radians, clockwise from the right. A whole ring starts at the top; half a ring runs
/// along its edge.
fn direction(index: usize, count: usize, edge: Option<RingEdge>) -> f32 {
    let along = (number(index) + 0.5) / number(count.max(1)) * PI;
    match edge {
        None => number(index) / number(count.max(1)) * TAU - PI / 2.0,
        Some(RingEdge::Left) => along - PI / 2.0,
        Some(RingEdge::Right) => -along - PI / 2.0,
        Some(RingEdge::Top) => PI - along,
        Some(RingEdge::Bottom) => PI + along,
    }
}

/// How far `to` is from `from` the short way round.
fn short(from: f32, to: f32) -> f32 {
    (to - from + PI).rem_euclid(TAU) - PI
}

/// What a key does while a ring is shown.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RingKey {
    /// Another action is pointed at.
    Point(usize),
    /// An action is chosen; none is the middle.
    Choose(Option<usize>),
    Close,
}

/// One action of a ring.
pub struct RingAction {
    icon: Icon,
    label: SharedString,
    detail: Option<SharedString>,
    media: Option<Corner>,
    danger: bool,
    disabled: bool,
}

impl RingAction {
    pub fn new(icon: Icon, label: impl Into<SharedString>) -> Self {
        Self { icon, label: label.into(), detail: None, media: None, danger: false, disabled: false }
    }

    /// What comes of it right now, in a few words: which screen, how long, how many.
    pub fn detail(mut self, detail: impl Into<SharedString>) -> Self {
        self.detail = Some(detail.into());
        self
    }

    /// What it is about to take or open, as a picture that fills the middle with the given radius at its corners;
    /// without it the middle shows the icon.
    pub fn media(mut self, media: impl FnOnce(Pixels) -> AnyElement + 'static) -> Self {
        self.media = Some(Box::new(media));
        self
    }

    /// It starts or ends a recording.
    pub fn danger(mut self) -> Self {
        self.danger = true;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// Up to eight actions on a band around the pointer, each in a direction of its own, so the hand learns them: a flick and
/// let go, or a press. The direction alone counts, not how far the pointer goes. The middle is a mirror: it shows what the
/// action pointed at is about to take, and with nothing pointed at it is the one act that is always there. The words stand
/// outside, always in the same place. Each action carries its number: that key chooses it at once, with no pointer.
///
/// It follows the pointer within its window. An app that shows it in a window of its own, or that takes the keys before
/// the ring is drawn, asks [`ActionRing::at`] and [`ActionRing::key`]. Half a ring stands where its window, or what holds
/// it, ends: the other half lies beyond that edge.
#[derive(IntoElement)]
pub struct ActionRing {
    id: SharedString,
    actions: Vec<RingAction>,
    label: SharedString,
    hint: Option<SharedString>,
    picture: AnyElement,
    edge: Option<RingEdge>,
    follows: bool,
    calm: bool,
    pointed: Option<usize>,
    point: Change<Option<usize>>,
    choose: Change<Option<usize>>,
    close: Option<Act>,
}

impl ActionRing {
    /// `label` and `picture` are those of the middle. `pointed` is the action pointed at, `point` is told of another
    /// one, and `choose` which one is chosen; none is the middle.
    pub fn new(
        id: impl Into<SharedString>,
        label: impl Into<SharedString>,
        picture: impl IntoElement,
        pointed: Option<usize>,
        point: impl Fn(&Option<usize>, &mut Window, &mut App) + 'static,
        choose: impl Fn(&Option<usize>, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            actions: Vec::new(),
            label: label.into(),
            hint: None,
            picture: picture.into_any_element(),
            edge: None,
            follows: true,
            calm: false,
            pointed,
            point: Rc::new(point),
            choose: Rc::new(choose),
            close: None,
        }
    }

    pub fn action(mut self, action: RingAction) -> Self {
        self.actions.push(action);
        self
    }

    /// A few words beside the name of the middle, such as how the ring is used, for someone who does not know it yet.
    pub fn hint(mut self, hint: impl Into<SharedString>) -> Self {
        self.hint = Some(hint.into());
        self
    }

    /// Half a ring, on an edge of the screen.
    pub fn edge(mut self, edge: RingEdge) -> Self {
        self.edge = Some(edge);
        self
    }

    /// Off in a ring that is part of a page, where only a press counts.
    pub fn follows(mut self, follows: bool) -> Self {
        self.follows = follows;
        self
    }

    /// The system asks for less motion: the mark is at once where it belongs.
    pub fn calm(mut self, calm: bool) -> Self {
        self.calm = calm;
        self
    }

    /// Escape puts it away.
    pub fn on_close(mut self, close: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.close = Some(Rc::new(close));
        self
    }

    /// How far a ring reaches from its centre.
    pub fn reach(edge: Option<RingEdge>, look: &Look) -> Pixels {
        (if edge.is_none() { look.part.action_ring_width } else { look.part.action_ring_half }) / 2.0
    }

    /// The action that lies in the direction of a pointer `away` from the centre, however far it is; none while the
    /// pointer has hardly moved. It needs no ring on the screen, so a quick flick counts before one is drawn.
    pub fn at(away: Point<Pixels>, count: usize, edge: Option<RingEdge>, look: &Look) -> Option<usize> {
        let (x, y) = (f32::from(away.x), f32::from(away.y));
        if x.hypot(y) < f32::from(Self::reach(edge, look)) * STILL {
            return None;
        }
        let to = y.atan2(x);
        let off = |index: usize| short(direction(index, count, edge), to).abs();
        (0..count).min_by(|a, b| off(*a).total_cmp(&off(*b)))
    }

    /// What `key` does in a ring of `count` actions with `pointed` pointed at; none for a key that is not the ring's.
    pub fn key(key: &str, pointed: Option<usize>, count: usize) -> Option<RingKey> {
        let last = count.checked_sub(1)?;
        match key {
            "escape" => Some(RingKey::Close),
            "enter" => Some(RingKey::Choose(pointed)),
            "right" | "down" => Some(RingKey::Point(pointed.map_or(0, |at| if at >= last { 0 } else { at + 1 }))),
            "left" | "up" => Some(RingKey::Point(pointed.map_or(last, |at| at.checked_sub(1).unwrap_or(last)))),
            _ => {
                let at = key.parse::<usize>().ok()?.checked_sub(1)?;
                (at <= last && at < 8).then_some(RingKey::Choose(Some(at)))
            }
        }
    }
}

/// Where the mark is on its way from one action to another.
#[derive(Clone, Copy)]
struct Turn {
    from: f32,
    to: f32,
    since: Instant,
    shown: bool,
}

impl Turn {
    /// The angle now, and whether it has arrived.
    fn now(self) -> (f32, bool) {
        let whole = Duration::from_millis(MOTION.fade.duration_ms.into());
        let part = (self.since.elapsed().as_secs_f32() / whole.as_secs_f32()).min(1.0);
        let left = 1.0 - part;
        (self.from + (self.to - self.from) * (1.0 - left * left), part >= 1.0)
    }

    /// Sends it to `angle` the short way round; at once when it was not shown.
    fn aim(&mut self, angle: f32, at_once: bool) {
        if self.shown && short(self.to, angle).abs() < 0.001 {
            return;
        }
        let from = self.now().0;
        let to = from + short(from, angle);
        *self = Self { from: if at_once || !self.shown { to } else { from }, to, since: Instant::now(), shown: true };
    }
}

/// Paints the mark: a piece of the band with round corners, `width` radians wide.
fn mark(bounds: Bounds<Pixels>, shape: Shape, angle: f32, width: f32, color: Hsla, window: &mut Window) {
    let reach = bounds.size.height / shape.high;
    let centre = bounds.origin + point(bounds.size.width * shape.centre.0, bounds.size.height * shape.centre.1);
    let at = |turn: f32, part: f32| {
        let turn = angle + turn;
        centre + point(reach * (turn.cos() * part), reach * (turn.sin() * part))
    };
    let (from, to, half) = (shape.from, shape.to, width / 2.0);
    let (inner, outer) = (half - CORNER / from, half - CORNER / to);
    let radii = |part: f32| point(reach * part, reach * part);
    let flat = Pixels::ZERO;
    let mut path = PathBuilder::fill();
    path.move_to(at(-outer, to));
    path.arc_to(radii(to), flat, false, true, at(outer, to));
    path.curve_to(at(half, to - CORNER), at(half, to));
    path.line_to(at(half, from + CORNER));
    path.curve_to(at(inner, from), at(half, from));
    path.arc_to(radii(from), flat, false, false, at(-inner, from));
    path.curve_to(at(-half, from + CORNER), at(-half, from));
    path.line_to(at(-half, to - CORNER));
    path.curve_to(at(-outer, to), at(-half, to));
    path.close();
    if let Ok(path) = path.build() {
        window.paint_path(path, color);
    }
}

/// Where the words of a ring stand: below it, or on the side it opens to.
fn words(edge: Option<RingEdge>, look: &Look) -> Div {
    let (gap, over) = (look.density.row_gap, look.part.popover_width);
    let place = div().absolute().flex();
    let across = |place: Div| place.left(-over).right(-over).justify_center();
    match edge {
        None | Some(RingEdge::Top) => across(place).top(relative(1.0)).mt(gap),
        Some(RingEdge::Bottom) => across(place).bottom(relative(1.0)).mb(gap),
        Some(RingEdge::Left) => place.left(relative(1.0)).ml(gap).top_0().h_full().items_center(),
        Some(RingEdge::Right) => place.right(relative(1.0)).mr(gap).top_0().h_full().items_center(),
    }
}

/// The name of what is pointed at, with what comes of it.
fn told(label: SharedString, detail: Option<SharedString>, look: &Look) -> Div {
    let (c, d) = (&look.color, &look.density);
    div()
        .flex()
        .flex_none()
        .items_center()
        .gap(d.row_gap)
        .px(d.inset_wide)
        .py(d.inset_tight)
        .rounded(look.radius.control)
        .bg(c.surface_overlay)
        .shadow(shadows(look.elevation.menu))
        .whitespace_nowrap()
        .child(div().text(&look.text.label_13_strong).text_color(c.text_primary).child(label))
        .children(detail.map(|detail| div().text(&look.text.label_12).text_color(c.text_secondary).child(detail)))
}

impl ActionRing {
    /// One action on the band: its icon with its number below.
    fn place(&self, index: usize, shape: Shape, look: &Look) -> impl IntoElement + use<> {
        let (c, d, action) = (&look.color, &look.density, &self.actions[index]);
        let pointed = self.pointed == Some(index);
        let on = if action.danger { c.status_danger_on_solid } else { c.text_on_accent };
        let (icon, digit) = if pointed { (on, on) } else { (c.text_secondary, c.text_tertiary) };
        let (angle, part) = (direction(index, self.actions.len(), self.edge), f32::midpoint(shape.from, shape.to));
        let (choose, name) = (self.choose.clone(), action.label.clone());
        let disabled = action.disabled;
        div()
            .id(ElementId::from(SharedString::from(format!("{}-{index}", self.id))))
            .debug_selector(move || found_by(&name, disabled))
            .absolute()
            .left(relative(shape.centre.0 + angle.cos() * part / shape.wide))
            .top(relative(shape.centre.1 + angle.sin() * part / shape.high))
            .ml(-d.control_lg / 2.0)
            .mt(-d.control_lg / 2.0)
            .size(d.control_lg)
            .flex()
            .flex_col()
            .items_center()
            .justify_center()
            .child(action.icon.draw(d.icon, icon))
            .child(div().text(&look.text.label_12).text_color(digit).child((index + 1).to_string()))
            .map(|s| {
                if disabled {
                    s.opacity(look.opacity.disabled)
                } else {
                    s.cursor_pointer().on_click(move |_, window, cx| choose(&Some(index), window, cx))
                }
            })
    }

    /// Draws the mark, and listens to the pointer wherever it is in the window.
    fn band(&self, angle: f32, shape: Shape, look: &Look) -> impl IntoElement + use<> {
        let (count, edge, pointed) = (self.actions.len(), self.edge, self.pointed);
        let width = (if edge.is_none() { TAU } else { PI }) / number(count.max(1)) * 0.86;
        let color = pointed
            .and_then(|at| self.actions.get(at))
            .map(|action| if action.danger { look.color.status_danger_solid } else { look.color.accent_default });
        let closed: Vec<bool> = self.actions.iter().map(|action| action.disabled).collect();
        let point_at = self.follows.then(|| self.point.clone());
        canvas(
            |_, _, _| {},
            move |bounds, (), window, _| {
                if let Some(color) = color {
                    mark(bounds, shape, angle, width.min(WIDEST), color, window);
                }
                let Some(point_at) = point_at else { return };
                let centre =
                    bounds.origin + point(bounds.size.width * shape.centre.0, bounds.size.height * shape.centre.1);
                window.on_mouse_event(move |event: &MouseMoveEvent, phase, window, cx| {
                    if !phase.bubble() {
                        return;
                    }
                    let at = Self::at(event.position - centre, count, edge, &Look::of(cx));
                    let at = at.filter(|at| !closed[*at]);
                    if at != pointed {
                        point_at(&at, window, cx);
                    }
                });
            },
        )
        .absolute()
        .size_full()
    }
}

impl RenderOnce for ActionRing {
    fn render(mut self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, shape) = (&look.color, &look.density, Shape::of(self.edge));
        let count = self.actions.len();
        self.pointed = self.pointed.filter(|at| *at < count);
        let turn =
            window.use_keyed_state(ElementId::from(SharedString::from(format!("{}-turn", self.id))), cx, |_, _| Turn {
                from: 0.0,
                to: 0.0,
                since: Instant::now(),
                shown: false,
            });
        let (angle, there) = turn.update(cx, |turn, _| {
            match self.pointed {
                Some(at) => turn.aim(direction(at, count, self.edge), self.calm),
                None => turn.shown = false,
            }
            turn.now()
        });
        if !there && self.pointed.is_some() {
            window.request_animation_frame();
        }
        let band = self.band(angle, shape, &look);
        let places: Vec<_> = (0..count).map(|index| self.place(index, shape, &look)).collect();
        let now = self.pointed.and_then(|at| self.actions.get_mut(at));
        let (label, detail, shown) = match now {
            Some(action) => (
                action.label.clone(),
                action.detail.clone(),
                action.media.take().map_or_else(
                    || action.icon.draw(d.icon_xl, c.text_primary).into_any_element(),
                    |media| media(look.radius.pill),
                ),
            ),
            None => (self.label.clone(), self.hint, self.picture),
        };
        let (point_at, choose, pressed, pointed) = (self.point, self.choose.clone(), self.choose, self.pointed);
        let (close, chosen, reach) = (self.close, pointed.filter(|_| self.follows), Self::reach(self.edge, &look));
        div()
            .id(ElementId::from(self.id))
            .occlude()
            .relative()
            .flex_none()
            .w(reach * shape.wide)
            .h(reach * shape.high)
            .tab_index(0)
            .on_key_down(move |event: &KeyDownEvent, window, cx| {
                match Self::key(event.keystroke.key.as_str(), pointed, count) {
                    Some(RingKey::Point(at)) => point_at(&Some(at), window, cx),
                    Some(RingKey::Choose(at)) => choose(&at, window, cx),
                    Some(RingKey::Close) => {
                        if let Some(close) = &close {
                            close(window, cx);
                        }
                    }
                    None => {}
                }
            })
            .child(
                shape.round(1.0).rounded(look.radius.pill).bg(c.surface_overlay).shadow(shadows(look.elevation.menu)),
            )
            .child(band)
            .children(places)
            .child(
                shape
                    .round(shape.middle)
                    .id("middle")
                    .debug_selector(|| "the middle".to_owned())
                    .rounded(look.radius.pill)
                    .bg(c.surface_sunken)
                    .flex()
                    .items_center()
                    .justify_center()
                    .child(shown)
                    .child(
                        div()
                            .absolute()
                            .size_full()
                            .rounded(look.radius.pill)
                            .border(look.border.default)
                            .border_color(c.line_subtle),
                    )
                    .cursor_pointer()
                    .on_click(move |_, window, cx| pressed(&chosen, window, cx)),
            )
            .child(words(self.edge, &look).child(told(label, detail, &look)))
    }
}

#[cfg(test)]
mod tests {
    use gpui_kit::px;

    use super::*;

    fn at(x: f32, y: f32, edge: Option<RingEdge>) -> Option<usize> {
        ActionRing::at(point(px(x), px(y)), 5, edge, &Look::default())
    }

    #[test]
    fn the_direction_alone_chooses_and_a_short_flick_is_enough() {
        for far in [30.0, 100.0, 2000.0] {
            assert_eq!(at(0.0, -far, None), Some(0));
            assert_eq!(at(far, -far * 0.3, None), Some(1));
            assert_eq!(at(far * 0.6, far * 0.8, None), Some(2));
            assert_eq!(at(-far * 0.6, far * 0.8, None), Some(3));
            assert_eq!(at(-far, -far * 0.3, None), Some(4));
        }
        assert_eq!(at(12.0, 12.0, None), None);
    }

    #[test]
    fn half_a_ring_runs_along_its_edge() {
        for (edge, first, last) in [
            (RingEdge::Left, (10.0, -90.0), (10.0, 90.0)),
            (RingEdge::Right, (-10.0, -90.0), (-10.0, 90.0)),
            (RingEdge::Top, (-90.0, 10.0), (90.0, 10.0)),
            (RingEdge::Bottom, (-90.0, -10.0), (90.0, -10.0)),
        ] {
            assert_eq!(at(first.0, first.1, Some(edge)), Some(0), "{edge:?}");
            assert_eq!(at(last.0, last.1, Some(edge)), Some(4), "{edge:?}");
        }
    }

    #[test]
    fn a_number_chooses_at_once_and_the_arrows_go_round() {
        assert_eq!(ActionRing::key("4", None, 5), Some(RingKey::Choose(Some(3))));
        assert_eq!(ActionRing::key("6", None, 5), None);
        assert_eq!(ActionRing::key("0", None, 5), None);
        assert_eq!(ActionRing::key("right", Some(4), 5), Some(RingKey::Point(0)));
        assert_eq!(ActionRing::key("left", Some(0), 5), Some(RingKey::Point(4)));
        assert_eq!(ActionRing::key("left", None, 5), Some(RingKey::Point(4)));
        assert_eq!(ActionRing::key("enter", Some(2), 5), Some(RingKey::Choose(Some(2))));
        assert_eq!(ActionRing::key("escape", None, 5), Some(RingKey::Close));
        assert_eq!(ActionRing::key("a", None, 5), None);
    }

    #[test]
    fn the_mark_goes_the_short_way_round() {
        assert!((short(0.1, TAU - 0.1) + 0.2).abs() < 0.001);
        assert!((short(TAU - 0.1, 0.1) - 0.2).abs() < 0.001);
    }
}
