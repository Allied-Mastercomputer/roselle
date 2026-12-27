//! The answer to an act that leaves nothing else to see, over the window it was done in.

use std::rc::Rc;

use gpui_kit::component::notification::Notification;
use gpui_kit::component::{ActiveTheme, Theme, WindowExt};
use gpui_kit::{
    Anchor, App, InteractiveElement, IntoElement, ParentElement, Pixels, SharedString, Styled, Window, div,
    prelude::FluentBuilder,
};

use super::{Act, Button, ButtonSize, Icon, Look, NoteTone, Styling, Tone};

/// Says in the window what came of an act, in the colours of its tone. It is the library's notification with the tokens
/// on it: the library places it, stacks several, and lets it leave by itself unless it is pointed at. The window is one
/// of `gpui_kit::open_window`. What happens while no window is open is a `FloatingCard` with the same tone.
#[derive(Clone)]
pub struct Toast {
    text: SharedString,
    detail: Option<SharedString>,
    icon: Icon,
    tone: NoteTone,
    place: Option<Anchor>,
    width: Option<Pixels>,
    stays: bool,
    action: Option<(SharedString, Act)>,
}

impl Toast {
    fn toned(tone: NoteTone, text: impl Into<SharedString>) -> Self {
        let (text, icon) = (text.into(), tone.icon());
        Self { text, detail: None, icon, tone, place: None, width: None, stays: false, action: None }
    }

    /// Something is done.
    pub fn done(text: impl Into<SharedString>) -> Self {
        Self::toned(NoteTone::Success, text)
    }

    /// Something asked for did not work.
    pub fn failed(text: impl Into<SharedString>) -> Self {
        Self::toned(NoteTone::Danger, text)
    }

    /// Something is about to be lost, or needs a second look.
    pub fn warning(text: impl Into<SharedString>) -> Self {
        Self::toned(NoteTone::Warning, text)
    }

    /// Something to know.
    pub fn info(text: impl Into<SharedString>) -> Self {
        Self::toned(NoteTone::Info, text)
    }

    /// Something is on, off or different now, shown by `icon`.
    pub fn new(icon: Icon, text: impl Into<SharedString>) -> Self {
        Self::info(text).icon(icon)
    }

    /// Another icon than the one of its tone.
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = icon;
        self
    }

    /// A second line, under the first.
    pub fn detail(mut self, detail: impl Into<SharedString>) -> Self {
        self.detail = Some(detail.into());
        self
    }

    /// One thing to do about it, such as undoing it. The toast leaves with the press.
    pub fn action(mut self, label: impl Into<SharedString>, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.action = Some((label.into(), Rc::new(act)));
        self
    }

    /// Another corner or edge of the window than the app's own.
    pub fn place(mut self, place: Anchor) -> Self {
        self.place = Some(place);
        self
    }

    /// Narrower than the width of the token.
    pub fn width(mut self, width: Pixels) -> Self {
        self.width = Some(width);
        self
    }

    /// It stays until it is closed.
    pub fn stays(mut self) -> Self {
        self.stays = true;
        self
    }

    /// Where the toasts of the app appear; the upper right corner until this is called.
    pub fn place_all(place: Anchor, cx: &mut App) {
        Theme::global_mut(cx).notification.placement = place;
    }

    /// Shows it in `window`. The same words again take the place of the first.
    pub fn show(self, window: &mut Window, cx: &mut App) {
        let look = Look::of(cx);
        let d = &look.density;
        let (ground, line, mark) = self.tone.colors(&look);
        let place = self.place.unwrap_or(cx.theme().notification.placement);
        let notification = Notification::new()
            .id1::<Self>(self.text.clone())
            .placement(place)
            .autohide(!self.stays)
            .rounded(look.radius.overlay)
            .border(look.border.default)
            .border_color(line)
            .bg(ground)
            .px(d.panel_padding)
            .py(d.inset_wide)
            .gap(d.row_gap)
            .when_some(self.width, |s, width| {
                // It stands at the edge the wider ones stand at.
                let s = s.w(width);
                match place {
                    Anchor::TopRight | Anchor::BottomRight | Anchor::RightCenter => s.ml_auto(),
                    Anchor::TopCenter | Anchor::BottomCenter => s.mx_auto(),
                    _ => s,
                }
            })
            .content(move |_, _, cx| {
                let look = Look::of(cx);
                let (c, d) = (&look.color, &look.density);
                let action = self.action.clone().map(|(label, act)| {
                    let toast = cx.entity().downgrade();
                    let press = move |window: &mut Window, cx: &mut App| {
                        toast.update(cx, |toast, cx| toast.dismiss(window, cx)).ok();
                        act(window, cx);
                    };
                    let button = Button::new("toast-action", label).tone(Tone::Secondary).size(ButtonSize::Small);
                    div().flex().pt(d.inset_tight).child(button.on_click(press))
                });
                let one_line = self.detail.is_none() && action.is_none();
                let badge = div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .size(d.control_sm)
                    .rounded(look.radius.pill)
                    .bg(mark)
                    .child(self.icon.draw(d.icon, ground));
                let words = div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_w_0()
                    .text_color(c.text_primary)
                    .child(div().text(&look.text.label_13_strong).child(self.text.clone()))
                    .children(
                        self.detail
                            .clone()
                            .map(|detail| div().text(&look.text.copy_13).text_color(c.text_secondary).child(detail)),
                    )
                    .children(action);
                div()
                    .debug_selector(|| "toast".to_owned())
                    .flex()
                    .map(|s| if one_line { s.items_center() } else { s.items_start() })
                    .gap(d.row_gap)
                    .child(badge)
                    .child(words)
                    .into_any_element()
            });
        window.push_notification(notification, cx);
    }
}
