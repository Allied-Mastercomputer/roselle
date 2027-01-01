//! A recording laid out over its length, to be cut and changed.

use std::cell::Cell;
use std::rc::Rc;

use gpui_kit::{
    AnyElement, App, AppContext, Bounds, ClickEvent, Div, DragMoveEvent, ElementId, Entity, Hsla, InteractiveElement,
    IntoElement, KeyDownEvent, MouseButton, MouseDownEvent, ParentElement, Pixels, RenderOnce, SharedString, Stateful,
    StatefulInteractiveElement, Styled, Svg, Window, canvas, div, prelude::FluentBuilder, relative,
};

use super::hint::hint;
use super::media::Corner;
use super::trim::Unseen;
use super::{Act, Change, Icon, Look, NoteTone, Styling};

/// The rows of a recording, one under the other, with the line of the moment that is shown. Every place in it is a
/// share of the stretch that is shown, from 0 to 1; what stands before or after it is not drawn. So the app shows a
/// part of a long recording by counting the shares from there.
#[derive(IntoElement)]
pub struct Timeline {
    position: f32,
    rows: Vec<AnyElement>,
    over: Vec<AnyElement>,
}

impl Timeline {
    pub fn new(position: f32) -> Self {
        Self { position, rows: Vec::new(), over: Vec::new() }
    }

    /// What goes through all rows: `TimelineMark`s and a `TimelineGuide`.
    pub fn over(mut self, over: impl IntoIterator<Item = AnyElement>) -> Self {
        self.over.extend(over);
        self
    }
}

impl ParentElement for Timeline {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.rows.extend(elements);
    }
}

/// Whether a place is in the stretch that is shown.
fn seen(at: f32) -> bool {
    (0.0..=1.0).contains(&at)
}

impl RenderOnce for Timeline {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let layer = || div().absolute().top_0().bottom_0().right_0().left(look.part.timeline_label);
        div()
            .relative()
            .flex()
            .flex_col()
            .w_full()
            .gap(look.density.inline_gap)
            .children(self.rows)
            .when(seen(self.position), |s| {
                s.child(
                    layer().child(
                        div()
                            .absolute()
                            .top_0()
                            .h_full()
                            .left(relative(self.position))
                            .w(look.border.focus)
                            .bg(look.color.status_danger_solid),
                    ),
                )
            })
            .when(!self.over.is_empty(), |s| s.child(layer().children(self.over)))
    }
}

/// What of a block is moved.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TimelineGrip {
    Start,
    End,
    Whole,
}

/// Where the pointer or the keys have a block now. The app answers with the span the block takes, which may hold at
/// something near.
#[derive(Debug, Clone, Copy)]
pub struct TimelineMove {
    pub span: (f32, f32),
    pub grip: TimelineGrip,
    /// It should not hold at anything: Alt is held, or the keys move it.
    pub free: bool,
}

/// Where the pointer or the keys have the moment that is shown.
#[derive(Debug, Clone, Copy)]
pub struct TimelineSeek {
    pub at: f32,
    /// It should not hold at anything: Alt is held, or the keys move it.
    pub free: bool,
}

/// What is dragged, and where it was when it was taken hold of.
#[derive(Clone)]
struct Held {
    id: SharedString,
    grip: TimelineGrip,
    span: (f32, f32),
}

/// `span` after `grip` of it went on by `by`.
fn moved((start, end): (f32, f32), grip: TimelineGrip, by: f32) -> (f32, f32) {
    match grip {
        TimelineGrip::Start => (start + by, end),
        TimelineGrip::End => (start, end + by),
        TimelineGrip::Whole => (start + by, end + by),
    }
}

/// How far an arrow key goes: one `step`, or ten with Shift.
fn steps(event: &KeyDownEvent, step: f32) -> Option<f32> {
    let step = if event.keystroke.modifiers.shift { step * 10.0 } else { step };
    match event.keystroke.key.as_str() {
        "left" => Some(-step),
        "right" => Some(step),
        _ => None,
    }
}

fn named(id: &SharedString, part: &str) -> SharedString {
    SharedString::from(format!("{id}-{part}"))
}

/// The times over the rows, first in a `Timeline`: pressing or dragging along it shows that moment, and so do the arrow
/// keys.
#[derive(IntoElement)]
pub struct TimelineRuler {
    id: SharedString,
    position: f32,
    ticks: Vec<(f32, SharedString)>,
    step: f32,
    aside: Option<AnyElement>,
    seek: Change<TimelineSeek>,
}

impl TimelineRuler {
    /// `step` is how far an arrow key goes, such as one frame; ten of them with Shift.
    pub fn new(
        id: impl Into<SharedString>,
        position: f32,
        step: f32,
        ticks: impl IntoIterator<Item = (f32, impl Into<SharedString>)>,
        seek: impl Fn(&TimelineSeek, &mut Window, &mut App) + 'static,
    ) -> Self {
        let ticks = ticks.into_iter().map(|(at, label)| (at, label.into())).collect();
        Self { id: id.into(), position, ticks, step, aside: None, seek: Rc::new(seek) }
    }

    /// What stands before the times, such as the ways to an earlier and a later stretch.
    pub fn aside(mut self, aside: impl IntoElement) -> Self {
        self.aside = Some(aside.into_any_element());
        self
    }
}

impl RenderOnce for TimelineRuler {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, position, step) = (&look.color, &look.density, self.position, self.step);
        let place = window
            .use_keyed_state(ElementId::from(named(&self.id, "place")), cx, |_, _| {
                Rc::new(Cell::new(Bounds::<Pixels>::default()))
            })
            .read(cx)
            .clone();
        let (measured, pressed, dragged, typed) = (place.clone(), self.seek.clone(), self.seek.clone(), self.seek);
        let own = self.id.clone();
        let held = Held { id: self.id.clone(), grip: TimelineGrip::Whole, span: (position, position) };
        let track = div()
            .id(ElementId::from(self.id.clone()))
            .debug_selector(|| self.id.to_string())
            .relative()
            .flex_1()
            .min_w_0()
            .cursor_pointer()
            .child(canvas(move |bounds, _, _| measured.set(bounds), |_, (), _, _| {}).absolute().size_full())
            .children(self.ticks.into_iter().filter(|(at, _)| seen(*at)).map(|(at, label)| {
                div()
                    .absolute()
                    .bottom(d.inline_gap)
                    .left(relative(at))
                    .pl(d.inset_tight)
                    .border_l(look.border.default)
                    .border_color(c.line_subtle)
                    .text(&look.text.label_12)
                    .text_color(c.text_secondary)
                    .whitespace_nowrap()
                    .child(label)
            }))
            .when(seen(position), |s| {
                s.child(
                    div()
                        .id(ElementId::from(named(&self.id, "knob")))
                        .debug_selector(|| format!("{}-knob", self.id))
                        .absolute()
                        .top_0()
                        .left(relative(position))
                        .ml(-d.inset_wide / 2.0)
                        .w(d.inset_wide)
                        .h(d.icon)
                        .rounded(look.radius.check)
                        .bg(c.status_danger_solid)
                        .tab_index(0)
                        .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                        .on_key_down(move |event: &KeyDownEvent, window, cx| {
                            if let Some(by) = steps(event, step) {
                                typed(&TimelineSeek { at: position + by, free: true }, window, cx);
                            }
                        }),
                )
            })
            .on_mouse_down(MouseButton::Left, move |press: &MouseDownEvent, window, cx| {
                let bounds = place.get();
                let at = (press.position.x - bounds.left()) / bounds.size.width;
                pressed(&TimelineSeek { at, free: press.modifiers.alt }, window, cx);
            })
            .on_drag(held, |_, _, _, cx| cx.new(|_| Unseen))
            .on_drag_move(move |event: &DragMoveEvent<Held>, window, cx| {
                if event.drag(cx).id == own {
                    let at = (event.event.position.x - event.bounds.left()) / event.bounds.size.width;
                    dragged(&TimelineSeek { at, free: event.event.modifiers.alt }, window, cx);
                }
            });
        div()
            .flex()
            .h(d.control_lg)
            .child(
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .gap(d.inline_gap)
                    .w(look.part.timeline_label)
                    .children(self.aside),
            )
            .child(track)
    }
}

/// One moment to come back to, over a `Timeline`: a small flag on the times and a thin line through all rows.
#[derive(IntoElement)]
pub struct TimelineMark {
    id: ElementId,
    label: SharedString,
    at: f32,
    count: usize,
    selected: bool,
    act: Act,
}

impl TimelineMark {
    /// `label` is told while it is pointed at, and stands beside the flag while it is selected.
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        at: f32,
        act: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        Self { id: id.into(), label: label.into(), at, count: 1, selected: false, act: Rc::new(act) }
    }

    /// So many marks that stand too near to be told apart.
    pub fn count(mut self, count: usize) -> Self {
        self.count = count;
        self
    }

    pub fn selected(mut self, selected: bool) -> Self {
        self.selected = selected;
        self
    }
}

impl RenderOnce for TimelineMark {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, act) = (&look.color, &look.density, self.act);
        let label = self.label.clone();
        div().absolute().top_0().h_full().left(relative(self.at)).when(seen(self.at), |s| {
            s.child(
                div()
                    .absolute()
                    .top_0()
                    .left_0()
                    .h_full()
                    .w(look.border.default)
                    .bg(c.status_warning_fg)
                    .when(!self.selected, |s| s.opacity(look.opacity.disabled)),
            )
            .child(
                div()
                    .id(self.id)
                    .debug_selector(|| label.to_string())
                    .absolute()
                    .top_0()
                    .left_0()
                    .occlude()
                    .flex()
                    .items_center()
                    .gap(d.inline_gap)
                    .h(d.icon)
                    .px(d.inset_tight)
                    .rounded_r(look.radius.check)
                    .bg(c.status_warning_fg)
                    .text(&look.text.label_12_strong)
                    .text_color(c.surface_ground)
                    .whitespace_nowrap()
                    .cursor_pointer()
                    .tab_index(0)
                    .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                    .tooltip(hint(self.label.clone(), Vec::new()))
                    .map(|s| {
                        if self.count > 1 {
                            s.child(self.count.to_string())
                        } else {
                            s.child(Icon::Flag.draw(d.icon_sm, c.surface_ground))
                        }
                    })
                    .when(self.selected, |s| s.child(self.label))
                    .on_click(move |_: &ClickEvent, window, cx| act(window, cx)),
            )
        })
    }
}

/// Where something stands while it is dragged, over a `Timeline`: a line through all rows with the time, which leaves the
/// flag of a mark in sight.
#[derive(IntoElement)]
pub struct TimelineGuide {
    at: f32,
    label: SharedString,
    caught: bool,
}

impl TimelineGuide {
    pub fn new(at: f32, label: impl Into<SharedString>) -> Self {
        Self { at, label: label.into(), caught: false }
    }

    /// Something near holds it.
    pub fn caught(mut self, caught: bool) -> Self {
        self.caught = caught;
        self
    }
}

impl RenderOnce for TimelineGuide {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let c = &look.color;
        let line = div().absolute().top_0().left_0().h_full();
        div().absolute().top_0().h_full().left(relative(self.at)).when(seen(self.at), |s| {
            s.child(if self.caught {
                line.border_l(look.border.focus).border_color(c.accent_default)
            } else {
                line.border_l(look.border.default).border_dashed().border_color(c.text_secondary)
            })
            .child(guide_label(self.label, self.caught, &look).top(look.density.icon))
        })
    }
}

/// The time at a guide line, with its middle on the line.
pub(super) fn guide_label(label: SharedString, caught: bool, look: &Look) -> gpui_kit::Div {
    let (c, room) = (&look.color, look.part.field_narrow);
    let (ground, words) =
        if caught { (c.accent_default, c.text_on_accent) } else { (c.surface_overlay, c.text_primary) };
    div().absolute().left(-room / 2.0).w(room).flex().justify_center().child(
        div()
            .px(look.density.inset_tight)
            .rounded(look.radius.check)
            .bg(ground)
            .text(&look.text.label_12_strong)
            .text_color(words)
            .whitespace_nowrap()
            .child(label),
    )
}

/// One part of the recording: its icon and name, then what happens in it.
#[derive(IntoElement)]
pub struct TimelineRow {
    icon: Icon,
    label: SharedString,
    tall: bool,
    children: Vec<AnyElement>,
}

impl TimelineRow {
    pub fn new(icon: Icon, label: impl Into<SharedString>) -> Self {
        Self { icon, label: label.into(), tall: false, children: Vec::new() }
    }

    /// For the recording itself, whose frames are shown.
    pub fn tall(mut self) -> Self {
        self.tall = true;
        self
    }
}

impl ParentElement for TimelineRow {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for TimelineRow {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, part) = (&look.color, &look.density, &look.part);
        div()
            .flex()
            .items_center()
            .child(
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .w(part.timeline_label)
                    .gap(d.row_gap)
                    .text(&look.text.label_12)
                    .text_color(c.text_secondary)
                    .child(self.icon.draw(d.icon, c.text_secondary))
                    .child(div().min_w_0().truncate().child(self.label)),
            )
            .child(
                div()
                    .relative()
                    .flex_1()
                    .min_w_0()
                    .overflow_hidden()
                    .h(if self.tall { part.timeline_clip } else { part.timeline_row })
                    .rounded(look.radius.control_lg)
                    .bg(c.surface_raised)
                    .children(self.children),
            )
    }
}

/// A stretch of a row, from one share of what is shown to another: a clip with its frames, or a block with its words.
#[derive(IntoElement)]
pub struct TimelineBlock {
    id: SharedString,
    label: SharedString,
    span: (f32, f32),
    icon: Option<Icon>,
    off: bool,
    detail: Option<SharedString>,
    tone: Option<NoteTone>,
    media: Option<Corner>,
    selected: bool,
    fixed: bool,
    step: f32,
    act: Act,
    change: Option<Change<TimelineMove>>,
    end: Option<Act>,
}

impl TimelineBlock {
    pub fn new(
        id: impl Into<SharedString>,
        label: impl Into<SharedString>,
        span: (f32, f32),
        act: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            span,
            icon: None,
            off: false,
            detail: None,
            tone: None,
            media: None,
            selected: false,
            fixed: false,
            step: 0.0,
            act: Rc::new(act),
            change: None,
            end: None,
        }
    }

    /// What kind of block it is, before its words.
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Its icon struck through: it hides something, or turns it off.
    pub fn off(mut self, off: bool) -> Self {
        self.off = off;
        self
    }

    /// A little more, after its words.
    pub fn detail(mut self, detail: impl Into<SharedString>) -> Self {
        self.detail = Some(detail.into());
        self
    }

    /// The colours of its kind; without one it has the accent.
    pub fn tone(mut self, tone: NoteTone) -> Self {
        self.tone = Some(tone);
        self
    }

    /// Frames in place of the words, drawn with corners of the given radius.
    pub fn media(mut self, media: impl FnOnce(Pixels) -> AnyElement + 'static) -> Self {
        self.media = Some(Box::new(media));
        self
    }

    pub fn selected(mut self, selected: bool) -> Self {
        self.selected = selected;
        self
    }

    /// Only its ends can be moved, as those of a clip.
    pub fn fixed(mut self) -> Self {
        self.fixed = true;
        self
    }

    /// It is dragged to another time, and by its ends made longer or shorter; taking hold of it selects it. The arrow
    /// keys move what has the focus by one `step`, or ten with Shift.
    pub fn on_move(mut self, step: f32, change: impl Fn(&TimelineMove, &mut Window, &mut App) + 'static) -> Self {
        self.step = step;
        self.change = Some(Rc::new(change));
        self
    }

    /// It was let go, by the pointer or the keys.
    pub fn on_end(mut self, end: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.end = Some(Rc::new(end));
        self
    }
}

/// The end of a block that is taken hold of to move it: a small knob on the very edge, where the block ends, so that
/// hardly anything of it is covered. It is taken hold of a little beside the knob too.
fn grip_of(id: &SharedString, grip: TimelineGrip, color: Hsla, look: &Look) -> Stateful<Div> {
    let (d, radius, at_start) = (&look.density, look.radius.check, grip == TimelineGrip::Start);
    let name = named(id, if at_start { "start" } else { "end" });
    div()
        .debug_selector(|| name.to_string())
        .id(ElementId::from(name))
        .absolute()
        .top_0()
        .h_full()
        .w(d.inset)
        .map(|s| if at_start { s.left_0().justify_start() } else { s.right_0().justify_end() })
        .occlude()
        .flex()
        .items_center()
        .cursor_ew_resize()
        .focus_visible(|s| s.border(look.border.focus).border_color(look.color.text_primary))
        .child(
            div()
                .w(d.inset_tight)
                .h(d.icon)
                .bg(color)
                .map(|s| if at_start { s.rounded_r(radius) } else { s.rounded_l(radius) }),
        )
}

/// What a block without frames says, with its icon drawn in the words' color. In a narrow one the detail gives way to
/// the name.
fn words_of(icon: Option<Svg>, label: SharedString, detail: Option<SharedString>, color: Hsla, look: &Look) -> Div {
    let gap = look.density.inline_gap;
    let name = div().min_w_0().truncate().text(&look.text.label_12_strong).child(label);
    // what does not fit beside the name wraps to a second line, which is out of sight
    div()
        .flex()
        .flex_wrap()
        .items_center()
        .justify_center()
        .content_start()
        .w_full()
        .h(look.density.icon)
        .overflow_hidden()
        .gap_x(gap)
        .text_color(color)
        .child(div().flex().items_center().max_w_full().min_w_0().h_full().gap(gap).children(icon).child(name))
        .children(detail.map(|text| {
            div().flex().flex_none().items_center().h_full().text(&look.text.label_12).whitespace_nowrap().child(text)
        }))
}

/// Remembers the press that may become a drag, and selects the block with `act`.
fn take_hold(
    taken: &Entity<Option<Pixels>>,
    act: Option<Act>,
) -> impl Fn(&MouseDownEvent, &mut Window, &mut App) + 'static {
    let taken = taken.clone();
    move |press, window, cx| {
        taken.update(cx, |taken, _| *taken = Some(press.position.x));
        if let Some(act) = &act {
            act(window, cx);
        }
    }
}

/// Tells the app that a block was let go, if it was held.
fn let_go(taken: &Entity<Option<Pixels>>, done: &Act) -> impl Fn(&mut Window, &mut App) + 'static {
    let (taken, done) = (taken.clone(), done.clone());
    move |window, cx| {
        if taken.update(cx, |taken, _| taken.take()).is_some() {
            done(window, cx);
        }
    }
}

impl RenderOnce for TimelineBlock {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, radius, span) = (&look.color, &look.density, look.radius.control_lg, self.span);
        let (ground, line, words) =
            self.tone.map_or((c.accent_subtle, c.accent_default, c.text_primary), |tone| tone.colors(&look));
        let grip_color = if self.selected || self.tone.is_none() { c.accent_default } else { words };
        let (width, line) =
            if self.selected { (look.border.focus, c.accent_default) } else { (look.border.default, line) };
        let taken = window.use_keyed_state(ElementId::from(named(&self.id, "taken")), cx, |_, _| None::<Pixels>);
        let (step, act, selected) = (self.step, self.act, self.selected);
        let (change, done) = (self.change, self.end.unwrap_or_else(|| Rc::new(|_, _| {})));
        let (movable, own) = (change.is_some(), self.id.clone());
        let hold = |grip| Held { id: own.clone(), grip, span };
        let press = || take_hold(&taken, (!selected).then(|| act.clone()));
        let keys = |grip| {
            let (change, done) = (change.clone(), done.clone());
            move |event: &KeyDownEvent, window: &mut Window, cx: &mut App| {
                if let (Some(by), Some(change)) = (steps(event, step), &change) {
                    change(&TimelineMove { span: moved(span, grip, by), grip, free: true }, window, cx);
                    done(window, cx);
                }
            }
        };
        let grip = |grip| {
            grip_of(&self.id, grip, grip_color, &look)
                .when(selected, |s| s.tab_index(0))
                .on_mouse_down(MouseButton::Left, press())
                .on_key_down(keys(grip))
                .on_drag(hold(grip), |_, _, _, cx| cx.new(|_| Unseen))
        };
        let clicked = act.clone();
        let body = div()
            .id(ElementId::from(self.id.clone()))
            .debug_selector(|| self.label.to_string())
            .relative()
            .size_full()
            .flex()
            .items_center()
            .justify_center()
            .overflow_hidden()
            .rounded(radius)
            .bg(ground)
            .cursor_pointer()
            .tab_index(0)
            .on_click(move |_: &ClickEvent, window, cx| clicked(window, cx))
            .when(movable && !self.fixed, |s| {
                s.cursor_grab()
                    .on_mouse_down(MouseButton::Left, press())
                    .on_key_down(keys(TimelineGrip::Whole))
                    .on_drag(hold(TimelineGrip::Whole), |_, _, _, cx| cx.new(|_| Unseen))
            })
            .map(|s| match self.media {
                Some(media) => s.child(media(radius)),
                None => s.px(if movable { d.inset_wide } else { d.inset }).child(words_of(
                    self.icon.map(|icon| {
                        let draw = if self.off { Icon::draw_off } else { Icon::draw };
                        draw(icon, d.icon_sm, words)
                    }),
                    self.label.clone(),
                    self.detail,
                    words,
                    &look,
                )),
            })
            .child(div().absolute().top_0().left_0().size_full().rounded(radius).border(width).border_color(line));
        let (from, to) = (span.0.max(0.0), span.1.min(1.0));
        let (end, start) = (
            (movable && span.1 <= 1.0).then(|| grip(TimelineGrip::End)),
            (movable && span.0 >= 0.0).then(|| grip(TimelineGrip::Start)),
        );
        let (up, away, at) = (let_go(&taken, &done), let_go(&taken, &done), taken.clone());
        // as wide as the row, so that the pointer is measured against all of it
        div()
            .absolute()
            .top_0()
            .left_0()
            .size_full()
            .when(to > from, |s| {
                s.child(
                    div()
                        .absolute()
                        .top_0()
                        .h_full()
                        .left(relative(from))
                        .w(relative(to - from))
                        .child(body)
                        .children(start)
                        .children(end),
                )
            })
            .when_some(change.clone(), |s, change| {
                s.on_drag_move(move |event: &DragMoveEvent<Held>, window, cx| {
                    let drag = event.drag(cx).clone();
                    let Some(from) = at.read(cx).filter(|_| drag.id == own) else { return };
                    let by = (event.event.position.x - from) / event.bounds.size.width;
                    let (span, free) = (moved(drag.span, drag.grip, by), event.event.modifiers.alt);
                    change(&TimelineMove { span, grip: drag.grip, free }, window, cx);
                })
                .on_mouse_up(MouseButton::Left, move |_, window, cx| up(window, cx))
                .on_mouse_up_out(MouseButton::Left, move |_, window, cx| away(window, cx))
            })
    }
}

/// The loudness of a sound over a row, each level from 0 to 1.
#[derive(IntoElement)]
pub struct TimelineWave {
    levels: Vec<f32>,
    muted: bool,
}

/// How much of the row the loudest sound takes.
const LOUDEST: f32 = 0.8;

impl TimelineWave {
    pub fn new(levels: impl IntoIterator<Item = f32>) -> Self {
        Self { levels: levels.into_iter().collect(), muted: false }
    }

    pub fn muted(mut self, muted: bool) -> Self {
        self.muted = muted;
        self
    }
}

impl RenderOnce for TimelineWave {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, line) = (&look.color, look.border.default);
        let color = if self.muted { c.text_tertiary } else { c.status_success_fg };
        div()
            .absolute()
            .top_0()
            .left_0()
            .size_full()
            .flex()
            .items_center()
            .gap(line)
            .px(look.density.inset_tight)
            .children(self.levels.into_iter().map(|level| {
                div()
                    .flex_1()
                    .min_h(line)
                    .h(relative(level.clamp(0.0, 1.0) * LOUDEST))
                    .rounded(look.radius.pill)
                    .bg(color)
            }))
    }
}
