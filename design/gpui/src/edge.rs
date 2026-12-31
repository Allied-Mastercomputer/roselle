//! The thin line on an edge of the screen.

use std::rc::Rc;
use std::time::Duration;

use gpui_kit::{
    AnyElement, App, ElementId, InteractiveElement, IntoElement, MouseButton, MouseDownEvent, MouseMoveEvent,
    ParentElement, RenderOnce, SharedString, StatefulInteractiveElement, Styled, Window, div, prelude::FluentBuilder,
};

use super::{Act, Change, Look, RingEdge, shadows};

/// How long the pointer rests on the line before it opens: passing over it does nothing.
const REST: Duration = Duration::from_millis(250);

/// A thin line that stays on an edge of the screen while the app has no window. Only the line itself answers to the
/// pointer, so nothing beside it is covered; pointed at, it grows into a tab with the app's mark. When the pointer rests
/// there with no button held, or presses, the app puts something in its place, such as half an `ActionRing`.
#[derive(IntoElement)]
pub struct EdgeTab {
    id: SharedString,
    edge: RingEdge,
    mark: AnyElement,
    rest: Option<Act>,
    press: Option<Change<MouseDownEvent>>,
    menu: Option<Act>,
}

/// What the line knows of the pointer.
#[derive(Default)]
struct Near {
    over: bool,
    /// Counts the visits, so that a wait knows whether the pointer went away meanwhile.
    visit: u32,
    waits: bool,
}

impl EdgeTab {
    /// `mark` is the app's own.
    pub fn new(id: impl Into<SharedString>, edge: RingEdge, mark: impl IntoElement) -> Self {
        Self { id: id.into(), edge, mark: mark.into_any_element(), rest: None, press: None, menu: None }
    }

    /// The pointer rests on it; leave it out when only a press is to open it.
    pub fn on_rest(mut self, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.rest = Some(Rc::new(act));
        self
    }

    /// It is pressed; from here on the app may move it along the edges.
    pub fn on_press(mut self, act: impl Fn(&MouseDownEvent, &mut Window, &mut App) + 'static) -> Self {
        self.press = Some(Rc::new(act));
        self
    }

    /// The other mouse button.
    pub fn on_menu(mut self, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.menu = Some(Rc::new(act));
        self
    }
}

impl RenderOnce for EdgeTab {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (d, round) = (&look.density, look.radius.control);
        let near =
            window.use_keyed_state(ElementId::from(SharedString::from(format!("{}-near", self.id))), cx, |_, _| {
                Near::default()
            });
        let over = near.read(cx).over;
        let (deep, long) = (if over { d.control_xs } else { d.bar }, look.part.edge_tab_length);
        let (hovered, moved, pressed) = (near.clone(), near.clone(), near);
        let (rest, press, menu, name) = (self.rest, self.press, self.menu, self.id.clone());
        div()
            .id(ElementId::from(self.id))
            .debug_selector(move || name.to_string())
            .occlude()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .overflow_hidden()
            .map(|s| match self.edge {
                RingEdge::Left => s.w(deep).h(long).rounded_r(round),
                RingEdge::Right => s.w(deep).h(long).rounded_l(round),
                RingEdge::Top => s.h(deep).w(long).rounded_b(round),
                RingEdge::Bottom => s.h(deep).w(long).rounded_t(round),
            })
            .bg(look.color.surface_overlay)
            .shadow(shadows(look.elevation.menu))
            .cursor_pointer()
            .when(over, |s| s.child(self.mark))
            .on_hover(move |over, _, cx| {
                hovered.update(cx, |near, cx| {
                    *near = Near { over: *over, visit: near.visit.wrapping_add(1), waits: false };
                    cx.notify();
                });
            })
            .when_some(rest, |s, rest| {
                s.on_mouse_move(move |event: &MouseMoveEvent, window, cx| {
                    let near = moved.clone();
                    let starts = near.update(cx, |near, _| {
                        let starts = event.pressed_button.is_none() && !near.waits;
                        near.waits |= starts;
                        starts.then_some(near.visit)
                    });
                    let (Some(visit), rest) = (starts, rest.clone()) else { return };
                    window
                        .spawn(cx, async move |cx| {
                            cx.background_executor().timer(REST).await;
                            cx.update(|window, cx| {
                                let now = near.read(cx);
                                if now.over && now.waits && now.visit == visit {
                                    rest(window, cx);
                                }
                            })
                            .ok();
                        })
                        .detach();
                })
            })
            .on_mouse_down(MouseButton::Left, move |event, window, cx| {
                pressed.update(cx, |near, _| near.visit = near.visit.wrapping_add(1));
                if let Some(press) = &press {
                    press(event, window, cx);
                }
            })
            .when_some(menu, |s, menu| s.on_mouse_down(MouseButton::Right, move |_, window, cx| menu(window, cx)))
    }
}
