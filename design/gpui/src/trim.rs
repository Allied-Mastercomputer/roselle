//! The strip that cuts a recording at both ends.

use std::rc::Rc;

use gpui_kit::{
    AnyElement, App, AppContext, Context, DragMoveEvent, ElementId, Empty, InteractiveElement, IntoElement,
    KeyDownEvent, ParentElement, Render, RenderOnce, SharedString, StatefulInteractiveElement, Styled, Window, div,
    prelude::FluentBuilder, relative,
};

use gpui_kit::Pixels;

use super::media::Corner;
use super::{Change, Look};

/// The frames of a recording with a handle at each end; what falls outside the two is dimmed. The arrow keys move a
/// handle by one step.
#[derive(IntoElement)]
pub struct TrimStrip {
    id: SharedString,
    media: Corner,
    max: u32,
    value: (u32, u32),
    marks: Vec<u32>,
    change: Change<(u32, u32)>,
}

impl TrimStrip {
    /// `media` draws the frames with the given radius at the outer corners of the first and the last. `max` is the length of the recording in steps, `value` where the kept part starts and ends.
    pub fn new(
        id: impl Into<SharedString>,
        media: impl FnOnce(Pixels) -> AnyElement + 'static,
        max: u32,
        value: (u32, u32),
        change: impl Fn(&(u32, u32), &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            media: Box::new(media),
            max: max.max(1),
            value,
            marks: Vec::new(),
            change: Rc::new(change),
        }
    }

    /// Moments that were marked while it was recorded, in steps from its start.
    pub fn marks(mut self, marks: impl IntoIterator<Item = u32>) -> Self {
        self.marks = marks.into_iter().collect();
        self
    }
}

/// Which handle is being dragged, and of which strip.
#[derive(Clone)]
struct Handle {
    strip: SharedString,
    end: bool,
}

/// What follows the pointer while a handle is dragged: nothing, the handle itself moves.
struct Unseen;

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

impl RenderOnce for TrimStrip {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let (max, value) = (self.max, self.value);
        let (from, to) = (share(value.0, max), share(value.1, max));
        let handle = |end: bool| {
            let change = self.change.clone();
            let grip = Handle { strip: self.id.clone(), end };
            div()
                .id(ElementId::from(SharedString::from(format!("{}-{}", self.id, if end { "end" } else { "start" }))))
                .debug_selector(|| format!("{}-{}", self.id, if end { "to" } else { "from" }))
                .absolute()
                .top_0()
                .h_full()
                .w(d.inset_wide)
                .map(|s| if end { s.right(relative(1.0 - to)) } else { s.left(relative(from)) })
                .flex()
                .items_center()
                .justify_center()
                .rounded(look.radius.control)
                .bg(c.accent_default)
                .cursor_ew_resize()
                .tab_index(0)
                .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                .child(div().w(look.border.default).h(d.icon_sm).bg(c.text_on_accent))
                .on_drag(grip, |_, _, _, cx| cx.new(|_| Unseen))
                .on_key_down(move |event: &KeyDownEvent, window, cx| {
                    let at = if end { value.1 } else { value.0 };
                    let to = match event.keystroke.key.as_str() {
                        "left" => at.saturating_sub(1),
                        "right" => at + 1,
                        _ => return,
                    };
                    change(&moved(value, end, to, max), window, cx);
                })
        };
        let (strip, change) = (self.id.clone(), self.change.clone());
        let dim = || div().absolute().top_0().h_full().bg(c.surface_scrim);
        div()
            .id(ElementId::from(self.id.clone()))
            .relative()
            .w_full()
            .on_drag_move(move |event: &DragMoveEvent<Handle>, window, cx| {
                let grip = event.drag(cx).clone();
                if grip.strip != strip {
                    return;
                }
                let along = (event.event.position.x - event.bounds.origin.x) / event.bounds.size.width;
                change(&moved(value, grip.end, step(along, max), max), window, cx);
            })
            .child((self.media)(look.radius.control))
            .child(dim().left_0().rounded_l(look.radius.control).w(relative(from)))
            .child(dim().right_0().rounded_r(look.radius.control).w(relative(1.0 - to)))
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
            .children(self.marks.into_iter().map(|at| {
                div()
                    .absolute()
                    .top_0()
                    .h_full()
                    .left(relative(share(at, max)))
                    .child(div().h_full().w(look.border.focus).bg(c.status_warning_fg))
                    .child(
                        div()
                            .absolute()
                            .top_0()
                            .left(-d.inset_tight)
                            .size(d.inset)
                            .rounded(look.radius.pill)
                            .bg(c.status_warning_fg),
                    )
            }))
            .child(handle(false))
            .child(handle(true))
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
