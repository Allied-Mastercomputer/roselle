//! What tells the person something: badges, notes on the screen, cards in its corner, progress, empty places.

use gpui_kit::{
    AnyElement, App, InteractiveElement, IntoElement, ParentElement, RenderOnce, SharedString, Styled, Window, div,
    prelude::FluentBuilder, relative,
};

use gpui_kit::Pixels;

use super::media::Corner;
use super::{Act, Button, ButtonSize, Icon, Look, Styling, Tone, shadows};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum BadgeTone {
    #[default]
    Neutral,
    Success,
    Warning,
}

/// A few words in a pill.
#[derive(IntoElement)]
pub struct Badge {
    text: SharedString,
    tone: BadgeTone,
    icon: Option<Icon>,
    small: bool,
}

impl Badge {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into(), tone: BadgeTone::default(), icon: None, small: false }
    }

    /// Something is done.
    pub fn done(text: impl Into<SharedString>) -> Self {
        Self { tone: BadgeTone::Success, icon: Some(Icon::Check), ..Self::new(text) }
    }

    pub fn tone(mut self, tone: BadgeTone) -> Self {
        self.tone = tone;
        self
    }

    pub fn small(mut self) -> Self {
        self.small = true;
        self
    }
}

impl RenderOnce for Badge {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let (ground, text) = match self.tone {
            BadgeTone::Neutral => (c.surface_active, c.text_primary),
            BadgeTone::Success => (c.status_success_bg, c.status_success_fg),
            BadgeTone::Warning => (c.status_warning_bg, c.status_warning_fg),
        };
        div()
            .flex()
            .flex_none()
            .items_center()
            .gap(d.inline_gap)
            .rounded(look.radius.pill)
            .bg(ground)
            .text(&look.text.label_12_strong)
            .text_color(text)
            .whitespace_nowrap()
            .map(|s| if self.small { s.h(d.icon_lg).px(d.inset) } else { s.h(d.control_xs).px(d.inset_wide) })
            .children(self.icon.map(|icon| icon.draw(d.icon_sm, text)))
            .child(self.text)
    }
}

/// A line over the screen itself.
#[derive(IntoElement)]
pub struct ScreenNote {
    text: SharedString,
    done: bool,
}

impl ScreenNote {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into(), done: false }
    }

    pub fn done(text: impl Into<SharedString>) -> Self {
        Self { done: true, ..Self::new(text) }
    }
}

impl RenderOnce for ScreenNote {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        div()
            .flex()
            .flex_none()
            .items_center()
            .gap(d.row_gap)
            .h(d.control_sm)
            .px(d.inset_wide)
            .rounded(look.radius.pill)
            .bg(c.surface_overlay)
            .shadow(shadows(look.elevation.menu))
            .text(&look.text.label_12)
            .text_color(c.text_primary)
            .whitespace_nowrap()
            .when(self.done, |s| s.child(Icon::Check.draw(d.icon_sm, c.status_success_fg)))
            .child(self.text)
    }
}

/// A card in the corner of the screen, for what was just made or went wrong. Left alone it goes by itself, an error later
/// than the rest; the app keeps it while the pointer is on it.
#[derive(IntoElement)]
pub struct FloatingCard {
    media: Option<Corner>,
    title: SharedString,
    detail: SharedString,
    body: Vec<AnyElement>,
    actions: Vec<AnyElement>,
    close: Option<(SharedString, Act)>,
    framed: bool,
}

impl FloatingCard {
    pub fn new(title: impl Into<SharedString>, detail: impl Into<SharedString>) -> Self {
        let (title, detail) = (title.into(), detail.into());
        Self { media: None, title, detail, body: Vec::new(), actions: Vec::new(), close: None, framed: false }
    }

    /// A picture across the card, drawn with the given radius at its two upper corners.
    pub fn media(mut self, media: impl FnOnce(Pixels) -> AnyElement + 'static) -> Self {
        self.media = Some(Box::new(media));
        self
    }

    /// With a line around it instead of its shadow, for a window that is just as large as the card.
    pub fn framed(mut self) -> Self {
        self.framed = true;
        self
    }

    pub fn action(mut self, action: impl IntoElement) -> Self {
        self.actions.push(action.into_any_element());
        self
    }

    pub fn on_close(mut self, label: impl Into<SharedString>, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.close = Some((label.into(), std::rc::Rc::new(act)));
        self
    }
}

impl ParentElement for FloatingCard {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.body.extend(elements);
    }
}

impl RenderOnce for FloatingCard {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let close = self.close.map(|(label, act)| {
            Button::new("close-card", label)
                .icon_only(Icon::Close)
                .tone(Tone::Ghost)
                .size(ButtonSize::Small)
                .on_click(move |window, cx| act(window, cx))
        });
        div()
            .occlude()
            .flex()
            .flex_col()
            .w(look.part.popover_width)
            .overflow_hidden()
            .rounded(look.radius.overlay)
            .bg(c.surface_overlay)
            .text_color(c.text_primary)
            .map(|s| {
                if self.framed {
                    s.border(look.border.default).border_color(c.line_strong)
                } else {
                    s.shadow(shadows(look.elevation.modal))
                }
            })
            .children(self.media.map(|media| {
                let picture = media(look.radius.overlay);
                div().border_b(look.border.default).border_color(c.line_subtle).child(picture)
            }))
            .child(
                div()
                    .flex()
                    .items_start()
                    .gap(d.row_gap)
                    .p(d.panel_padding)
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .flex_1()
                            .min_w_0()
                            .child(div().truncate().text(&look.text.label_13_strong).child(self.title))
                            .child(div().text(&look.text.copy_13).text_color(c.text_secondary).child(self.detail)),
                    )
                    .children(close),
            )
            .when(!self.body.is_empty(), |s| s.child(div().px(d.panel_padding).pb(d.panel_padding).children(self.body)))
            .when(!self.actions.is_empty(), |s| {
                s.child(
                    div()
                        .flex()
                        .flex_wrap()
                        .gap(d.inline_gap)
                        .px(d.panel_padding)
                        .pb(d.panel_padding)
                        .children(self.actions),
                )
            })
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum ProgressTone {
    #[default]
    Success,
    Warning,
}

/// How much of something is used, from 0 to 1.
#[derive(IntoElement)]
pub struct Progress(pub f32, pub ProgressTone);

impl RenderOnce for Progress {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let c = &look.color;
        let color = if self.1 == ProgressTone::Warning { c.status_warning_fg } else { c.status_success_fg };
        div()
            .flex_none()
            .w_full()
            .h(look.density.bar)
            .overflow_hidden()
            .rounded(look.radius.pill)
            .bg(c.surface_active)
            .child(div().h_full().w(relative(self.0.clamp(0.0, 1.0))).rounded(look.radius.pill).bg(color))
    }
}

/// A place with nothing in it yet, and what to do about that.
#[derive(IntoElement)]
pub struct EmptyState {
    pub title: SharedString,
    pub hint: SharedString,
}

impl RenderOnce for EmptyState {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(d.inline_gap)
            .px(d.card_padding)
            .py(d.region_gap)
            .rounded(look.radius.card)
            .border(look.border.default)
            .border_color(c.line_subtle)
            .bg(c.surface_ground)
            .text_center()
            .child(div().text(&look.text.heading_16).text_color(c.text_primary).child(self.title))
            .child(div().text(&look.text.copy_14).text_color(c.text_secondary).child(self.hint))
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum NoteTone {
    #[default]
    Info,
    Warning,
    Danger,
}

/// A line that stays where it matters until its cause is gone.
#[derive(IntoElement)]
pub struct Note {
    text: SharedString,
    tone: NoteTone,
}

impl Note {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into(), tone: NoteTone::default() }
    }

    pub fn tone(mut self, tone: NoteTone) -> Self {
        self.tone = tone;
        self
    }
}

impl RenderOnce for Note {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let (ground, line, text) = match self.tone {
            NoteTone::Info => (c.status_info_bg, c.status_info_border, c.status_info_fg),
            NoteTone::Warning => (c.status_warning_bg, c.status_warning_border, c.status_warning_fg),
            NoteTone::Danger => (c.status_danger_bg, c.status_danger_border, c.status_danger_fg),
        };
        div()
            .flex()
            .items_center()
            .gap(d.row_gap)
            .px(d.inset_wide)
            .py(d.inset_tight)
            .rounded(look.radius.control)
            .border(look.border.default)
            .border_color(line)
            .bg(ground)
            .text(&look.text.copy_13)
            .text_color(text)
            .child(Icon::Alert.draw(d.icon, text))
            .child(div().flex_1().min_w_0().child(self.text))
    }
}
