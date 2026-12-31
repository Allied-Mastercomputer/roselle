//! The strip that cuts a recording at both ends.

use std::rc::Rc;

use gpui_kit::{
    AnyElement, App, AppContext, Context, Div, DragMoveEvent, ElementId, Empty, InteractiveElement, IntoElement,
    KeyDownEvent, MouseButton, ParentElement, Render, RenderOnce, SharedString, Stateful, StatefulInteractiveElement,
    Styled, Window, div, prelude::FluentBuilder, px, relative,
};

use gpui_kit::Pixels;

use super::media::Corner;
use super::timeline::guide_label;
use super::{Act, Change, Look};

/// Where the pointer or the keys have the ends of a `TrimStrip`, in steps. The app answers with the ends they take,
/// which may hold at something near.
#[derive(Debug, Clone, Copy)]
pub struct TrimMove {
    pub value: (u32, u32),
    /// It should not hold at anything: Alt is held, or the keys move it.
    pub free: bool,
}

/// The frames of a recording with a handle at each end. The handles stand outside the part that is kept, so that their
/// inner edges are where it is cut and no frame of it is covered; what falls outside is dimmed. The frames leave room for
/// a handle before and after them. The arrow keys move a handle by one step, or ten with Shift.
#[derive(IntoElement)]
pub struct TrimStrip {
    id: SharedString,
    media: Corner,
    max: u32,
    value: (u32, u32),
    marks: Vec<u32>,
    guide: Option<(u32, SharedString, bool)>,
    change: Change<TrimMove>,
    end: Option<Act>,
}

impl TrimStrip {
    /// `media` draws the frames with the given radius at the outer corners of the first and the last, which is none here. `max` is the length of the recording in steps, `value` where the kept part starts and ends.
    pub fn new(
        id: impl Into<SharedString>,
        media: impl FnOnce(Pixels) -> AnyElement + 'static,
        max: u32,
        value: (u32, u32),
        change: impl Fn(&TrimMove, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            media: Box::new(media),
            max: max.max(1),
            value,
            marks: Vec::new(),
            guide: None,
            change: Rc::new(change),
            end: None,
        }
    }

    /// Moments that were marked while it was recorded, in steps from its start.
    pub fn marks(mut self, marks: impl IntoIterator<Item = u32>) -> Self {
        self.marks = marks.into_iter().collect();
        self
    }

    /// While a handle is moved: where it is, the time there, and whether something near holds it.
    pub fn guide(mut self, at: u32, label: impl Into<SharedString>, caught: bool) -> Self {
        self.guide = Some((at, label.into(), caught));
        self
    }

    /// The handle was let go, by the pointer or the keys.
    pub fn on_end(mut self, end: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.end = Some(Rc::new(end));
        self
    }
}

/// Which handle is being dragged, and of which strip.
#[derive(Clone)]
struct Handle {
    strip: SharedString,
    end: bool,
}

/// Where the pointer took hold of a handle, and the step the handle was at.
#[derive(Clone, Copy)]
struct Hold {
    from: Pixels,
    at: u32,
    moved: bool,
}

/// What follows the pointer while a handle is dragged: nothing, the handle itself moves.
pub(super) struct Unseen;

impl Render for Unseen {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        Empty
    }
}

/// The kept part after one of its ends went to `to`; at least one step stays.
fn moved((start, end): (u32, u32), at_end: bool, to: u32, max: u32) -> (u32, u32) {
    if at_end { (start, to.clamp(start + 1, max)) } else { (to.min(end - 1), end) }
}

/// How far along the strip `step` is, 0 to 1.
#[allow(clippy::cast_precision_loss, reason = "a recording has far fewer steps than f32 holds")]
fn share(step: u32, max: u32) -> f32 {
    step as f32 / max as f32
}

/// The step at `share` of the strip.
#[allow(
    clippy::cast_possible_truncation,
    clippy::cast_sign_loss,
    clippy::cast_precision_loss,
    reason = "clamped to the strip"
)]
fn step(share: f32, max: u32) -> u32 {
    (share.clamp(0.0, 1.0) * max as f32).round() as u32
}

/// A marked moment: a thin line with a small flag at its top.
fn flag(at: f32, look: &Look) -> Div {
    let color = look.color.status_warning_fg;
    div().absolute().top_0().h_full().left(relative(at)).child(div().h_full().w(look.border.default).bg(color)).child(
        div()
            .absolute()
            .top_0()
            .left_0()
            .w(look.density.inset_wide)
            .h(look.density.inset)
            .rounded_r(look.radius.check)
            .bg(color),
    )
}

/// A handle outside the kept part, with its inner edge at the cut.
fn grip_of(strip: &SharedString, end: bool, cut: f32, look: &Look) -> Stateful<Div> {
    let (c, d, radius) = (&look.color, &look.density, look.radius.control);
    div()
        .id(ElementId::from(SharedString::from(format!("{strip}-{}", if end { "end" } else { "start" }))))
        .debug_selector(|| format!("{strip}-{}", if end { "to" } else { "from" }))
        .absolute()
        .top_0()
        .h_full()
        .left(relative(cut))
        .w(d.inset_wide)
        .map(|s| if end { s.rounded_r(radius) } else { s.ml(-d.inset_wide).rounded_l(radius) })
        .flex()
        .items_center()
        .justify_center()
        .bg(c.accent_default)
        .cursor_ew_resize()
        .tab_index(0)
        .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
        .child(div().w(look.border.default).h(d.icon_sm).bg(c.text_on_accent))
}

/// The line of a handle that is moved, with the time over the strip.
fn guide(at: f32, label: SharedString, caught: bool, look: &Look) -> Div {
    let line = div().absolute().top_0().left_0().h_full().border_color(look.color.text_primary);
    div()
        .absolute()
        .top_0()
        .h_full()
        .left(relative(at))
        .child(if caught {
            line.border_l(look.border.focus)
        } else {
            line.border_l(look.border.default).border_dashed()
        })
        .child(guide_label(label, caught, look).bottom_full().mb(look.density.inset_tight))
}

impl RenderOnce for TrimStrip {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let (max, value) = (self.max, self.value);
        let (from, to) = (share(value.0, max), share(value.1, max));
        let done = self.end.unwrap_or_else(|| Rc::new(|_, _| {}));
        let press =
            window.use_keyed_state(ElementId::from(SharedString::from(format!("{}-held", self.id))), cx, |_, _| {
                None::<Hold>
            });
        let handle = |end: bool| {
            let (change, done, held) = (self.change.clone(), done.clone(), press.clone());
            let at = if end { value.1 } else { value.0 };
            let grip = Handle { strip: self.id.clone(), end };
            grip_of(&self.id, end, if end { to } else { from }, &look)
                .on_mouse_down(MouseButton::Left, move |event, _, cx| {
                    held.update(cx, |hold, _| *hold = Some(Hold { from: event.position.x, at, moved: false }));
                })
                .on_drag(grip, |_, _, _, cx| cx.new(|_| Unseen))
                .on_key_down(move |event: &KeyDownEvent, window, cx| {
                    let by = if event.keystroke.modifiers.shift { 10 } else { 1 };
                    let to = match event.keystroke.key.as_str() {
                        "left" => at.saturating_sub(by),
                        "right" => at + by,
                        _ => return,
                    };
                    change(&TrimMove { value: moved(value, end, to, max), free: true }, window, cx);
                    done(window, cx);
                })
        };
        let (strip, change, held) = (self.id.clone(), self.change.clone(), press.clone());
        let let_go = || {
            let (held, done) = (press.clone(), done.clone());
            move |window: &mut Window, cx: &mut App| {
                if held.update(cx, |hold, _| hold.take()).is_some_and(|hold| hold.moved) {
                    done(window, cx);
                }
            }
        };
        let (up, away) = (let_go(), let_go());
        let dim = || div().absolute().top_0().h_full().bg(c.surface_scrim);
        let frames = div()
            .id(ElementId::from(self.id.clone()))
            .relative()
            .w_full()
            .on_drag_move(move |event: &DragMoveEvent<Handle>, window, cx| {
                let grip = event.drag(cx).clone();
                if grip.strip != strip {
                    return;
                }
                let taken = held.update(cx, |hold, _| {
                    hold.as_mut().map(|hold| {
                        hold.moved = true;
                        *hold
                    })
                });
                let Some(taken) = taken else { return };
                let by = (event.event.position.x - taken.from) / event.bounds.size.width;
                let to = moved(value, grip.end, step(share(taken.at, max) + by, max), max);
                change(&TrimMove { value: to, free: event.event.modifiers.alt }, window, cx);
            })
            .child((self.media)(px(0.0)))
            .child(dim().left_0().w(relative(from)))
            .child(dim().right_0().w(relative(1.0 - to)))
            .child(
                div()
                    .absolute()
                    .top_0()
                    .h_full()
                    .left(relative(from))
                    .right(relative(1.0 - to))
                    .border_t(look.border.focus)
                    .border_b(look.border.focus)
                    .border_color(c.accent_default),
            )
            .child(handle(false))
            .child(handle(true))
            // over the handles, so that a mark is still seen with one on it
            .children(self.marks.into_iter().map(|at| flag(share(at, max), &look)))
            .children(self.guide.map(|(at, label, caught)| guide(share(at, max), label, caught, &look)))
            .on_mouse_up(MouseButton::Left, move |_, window, cx| up(window, cx))
            .on_mouse_up_out(MouseButton::Left, move |_, window, cx| away(window, cx));
        div().w_full().px(d.inset_wide).rounded(look.radius.control).bg(c.surface_sunken).child(frames)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_handle_stops_one_step_before_the_other_and_at_the_ends() {
        assert_eq!(moved((10, 20), false, 25, 100), (19, 20));
        assert_eq!(moved((10, 20), true, 3, 100), (10, 11));
        assert_eq!(moved((10, 20), true, 500, 100), (10, 100));
        assert_eq!(moved((10, 20), false, 0, 100), (0, 20));
    }

    #[test]
    fn a_place_on_the_strip_and_its_step_agree() {
        for at in [0, 1, 36, 143, 144] {
            assert_eq!(step(share(at, 144), 144), at);
        }
        assert_eq!((step(-1.0, 144), step(2.0, 144)), (0, 144));
    }
}
