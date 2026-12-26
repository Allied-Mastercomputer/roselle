//! The answer to an act that leaves nothing else to see: one line at the lower edge of the window it was done in.

use std::collections::HashMap;
use std::time::Duration;

use am_tokens::window::RATIO;
use gpui_kit::{
    AnyWindowHandle, App, Global, InteractiveElement, IntoElement, ParentElement, RenderOnce, SharedString,
    StatefulInteractiveElement, Styled, Window, WindowId, div, prelude::FluentBuilder,
};

use super::{Act, Button, ButtonSize, Icon, Look, Styling, Tone, shadows};

/// Says in the window that something is done, and leaves by itself; it stays while the pointer is on it. A new one takes
/// the place of the one before. `WindowFrame` draws it, so `show` is all an app calls. What went wrong is no toast: it
/// is a `Note` where it matters, or a card, which stays longer.
#[derive(Clone)]
pub struct Toast {
    text: SharedString,
    icon: Icon,
    done: bool,
    action: Option<(SharedString, Act)>,
}

impl Toast {
    /// Something is done.
    pub fn done(text: impl Into<SharedString>) -> Self {
        Self { text: text.into(), icon: Icon::Check, done: true, action: None }
    }

    /// Something is on, off or different now, shown by `icon`.
    pub fn new(icon: Icon, text: impl Into<SharedString>) -> Self {
        Self { text: text.into(), icon, done: false, action: None }
    }

    /// One thing to do about it, such as undoing it. The toast leaves with the press, and stays longer without one.
    pub fn action(mut self, label: impl Into<SharedString>, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.action = Some((label.into(), std::rc::Rc::new(act)));
        self
    }

    /// Shows it in `window`.
    pub fn show(self, window: &mut Window, cx: &mut App) {
        let stay = self.stay();
        let turn = Toasts::next(cx);
        let handle = window.window_handle();
        cx.default_global::<Toasts>().shown.insert(handle.window_id(), Shown { turn, toast: self });
        leave_after(stay, turn, handle, cx);
        window.refresh();
    }

    fn stay(&self) -> Duration {
        let time = if self.action.is_some() { RATIO.toast_time_action } else { RATIO.toast_time };
        Duration::from_secs_f32(time / 1000.0)
    }
}

struct Shown {
    /// Which wait it leaves with; a wait of another turn is over.
    turn: u64,
    toast: Toast,
}

#[derive(Default)]
struct Toasts {
    turns: u64,
    shown: HashMap<WindowId, Shown>,
}

impl Global for Toasts {}

impl Toasts {
    fn next(cx: &mut App) -> u64 {
        let toasts = cx.default_global::<Self>();
        toasts.turns += 1;
        toasts.turns
    }
}

fn leave_after(stay: Duration, turn: u64, window: AnyWindowHandle, cx: &App) {
    cx.spawn(async move |cx| {
        cx.background_executor().timer(stay).await;
        cx.update(|cx| {
            let shown = &mut cx.default_global::<Toasts>().shown;
            if shown.get(&window.window_id()).is_some_and(|toast| toast.turn == turn) {
                shown.remove(&window.window_id());
                // A window that is closed by now has nothing left to draw.
                window.update(cx, |_, window, _| window.refresh()).ok();
            }
        });
    })
    .detach();
}

/// The toast of the window, over its lower edge and clear of its bar.
#[derive(IntoElement)]
pub(crate) struct ToastLayer;

impl RenderOnce for ToastLayer {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let id = window.window_handle().window_id();
        let toast = cx.try_global::<Toasts>().and_then(|toasts| toasts.shown.get(&id)).map(|shown| shown.toast.clone());
        let bar = d.control_height + d.inset_wide + d.inset_wide;
        div()
            .absolute()
            .left_0()
            .right_0()
            .bottom(bar + d.stack_gap)
            .flex()
            .justify_center()
            .px(d.panel_padding)
            .when_some(toast, |layer, toast| {
                let stay = toast.stay();
                let color = if toast.done { c.status_success_fg } else { c.text_link };
                let action = toast.action.map(|(label, act)| {
                    Button::new("toast-action", label).tone(Tone::Secondary).size(ButtonSize::Small).on_click(
                        move |window, cx| {
                            cx.default_global::<Toasts>().shown.remove(&id);
                            window.refresh();
                            act(window, cx);
                        },
                    )
                });
                layer.child(
                    div()
                        .id("toast")
                        .debug_selector(|| "toast".to_owned())
                        .occlude()
                        .flex()
                        .items_center()
                        .gap(d.row_gap)
                        .min_h(d.control_lg)
                        .max_w_full()
                        .px(d.inset_wide)
                        .py(d.inset_tight)
                        .rounded(look.radius.overlay)
                        .bg(c.surface_overlay)
                        .shadow(shadows(look.elevation.menu))
                        .text(&look.text.label_13)
                        .text_color(c.text_primary)
                        .child(toast.icon.draw(d.icon, color))
                        .child(div().min_w_0().child(toast.text))
                        .children(action)
                        .on_hover(move |on, window, cx| {
                            // While the pointer is on it no wait is its own; once it is off, a whole new one starts.
                            let turn = Toasts::next(cx);
                            if let Some(shown) = cx.default_global::<Toasts>().shown.get_mut(&id) {
                                shown.turn = turn;
                                if !on {
                                    leave_after(stay, turn, window.window_handle(), cx);
                                }
                            }
                        }),
                )
            })
    }
}
