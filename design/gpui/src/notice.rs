//! What tells the person something: badges, notes on the screen, cards in its corner, progress, empty places.

use gpui_kit::{
    AnyElement, App, InteractiveElement, IntoElement, ParentElement, RenderOnce, SharedString, Styled, Window, div,
    prelude::FluentBuilder, relative,
};

use gpui_kit::{Hsla, Pixels};

use super::media::Corner;
use super::{Act, Button, ButtonSize, Icon, Look, Styling, Tone, shadows};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum BadgeTone {
    #[default]
    Neutral,
    Success,
    Warning,
    Info,
    Danger,
    Accent,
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
            BadgeTone::Info => (c.status_info_bg, c.status_info_fg),
            BadgeTone::Danger => (c.status_danger_bg, c.status_danger_fg),
            BadgeTone::Accent => (c.accent_subtle, c.text_link),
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
    detail: Option<SharedString>,
    mark: Option<(Icon, NoteTone)>,
}

impl ScreenNote {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into(), detail: None, mark: None }
    }

    pub fn done(text: impl Into<SharedString>) -> Self {
        Self::new(text).mark(Icon::Check, NoteTone::Success)
    }

    /// An icon in the colour of the news.
    pub fn mark(mut self, icon: Icon, tone: NoteTone) -> Self {
        self.mark = Some((icon, tone));
        self
    }

    /// What it means for what goes on, under the line, as for a microphone that was lost.
    pub fn detail(mut self, detail: impl Into<SharedString>) -> Self {
        self.detail = Some(detail.into());
        self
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
            .rounded(look.radius.control_lg)
            .bg(c.surface_overlay)
            .shadow(shadows(look.elevation.menu))
            .text_color(c.text_primary)
            .whitespace_nowrap()
            .map(|s| {
                if self.detail.is_some() {
                    s.px(d.panel_padding).py(d.inset).text(&look.text.label_13_strong)
                } else {
                    s.h(d.control_sm).px(d.inset_wide).text(&look.text.label_12)
                }
            })
            .children(self.mark.map(|(icon, tone)| {
                let (_, _, color) = tone.colors(&look);
                icon.draw(if self.detail.is_some() { d.icon_lg } else { d.icon_sm }, color)
            }))
            .child(div().flex().flex_col().child(self.text).children(
                self.detail.map(|detail| div().text(&look.text.label_12).text_color(c.text_secondary).child(detail)),
            ))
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
    tone: Option<NoteTone>,
}

impl FloatingCard {
    pub fn new(title: impl Into<SharedString>, detail: impl Into<SharedString>) -> Self {
        let (title, detail) = (title.into(), detail.into());
        Self {
            media: None,
            title,
            detail,
            body: Vec::new(),
            actions: Vec::new(),
            close: None,
            framed: false,
            tone: None,
        }
    }

    /// The kind of news, with its icon and colours; a card that shows what was just made has none.
    pub fn tone(mut self, tone: NoteTone) -> Self {
        self.tone = Some(tone);
        self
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
        let tone = self.tone.map(|tone| (tone.icon(), tone.colors(&look)));
        let (ground, line) = tone.map_or((c.surface_overlay, c.line_strong), |(_, (ground, line, _))| (ground, line));
        div()
            .occlude()
            .flex()
            .flex_col()
            .w(look.part.popover_width)
            .overflow_hidden()
            .rounded(look.radius.overlay)
            .bg(ground)
            .text_color(c.text_primary)
            .when(self.framed || tone.is_some(), |s| s.border(look.border.default).border_color(line))
            .when(!self.framed, |s| s.shadow(shadows(look.elevation.modal)))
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
                    .children(tone.map(|(icon, (_, _, mark))| icon.draw(d.icon, mark)))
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
    /// How much room is taken, with enough left.
    #[default]
    Success,
    Warning,
    Danger,
    /// How far something is, such as the steps of a lesson.
    Accent,
}

/// How much of something is used or done, from 0 to 1.
#[derive(IntoElement)]
pub struct Progress(pub f32, pub ProgressTone);

impl RenderOnce for Progress {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let c = &look.color;
        let color = match self.1 {
            ProgressTone::Success => c.status_success_fg,
            ProgressTone::Warning => c.status_warning_fg,
            ProgressTone::Danger => c.status_danger_fg,
            ProgressTone::Accent => c.accent_default,
        };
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

/// A place with nothing in it yet, and what to do about that, with the buttons that do it.
#[derive(IntoElement)]
pub struct EmptyState {
    title: SharedString,
    hint: SharedString,
    actions: Vec<Button>,
}

impl EmptyState {
    pub fn new(title: impl Into<SharedString>, hint: impl Into<SharedString>) -> Self {
        Self { title: title.into(), hint: hint.into(), actions: Vec::new() }
    }

    /// Stands under the words; several stand in a row, in the order they are given.
    pub fn action(mut self, action: Button) -> Self {
        self.actions.push(action);
        self
    }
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
            .child(
                div()
                    .max_w(look.part.dialog_narrow)
                    .text(&look.text.copy_14)
                    .text_color(c.text_secondary)
                    .child(self.hint),
            )
            .when(!self.actions.is_empty(), |s| {
                let row = div().flex().flex_wrap().items_center().justify_center().gap(d.row_gap).mt(d.inset);
                s.child(row.children(self.actions))
            })
    }
}

/// A state of the whole window, across it, while that lasts: something it needs is missing, or kept from it.
#[derive(IntoElement)]
pub struct Banner {
    text: SharedString,
    tone: NoteTone,
    action: Option<Button>,
}

impl Banner {
    pub fn new(text: impl Into<SharedString>, tone: NoteTone) -> Self {
        Self { text: text.into(), tone, action: None }
    }

    /// What can be done about it, at its end.
    pub fn action(mut self, action: Button) -> Self {
        self.action = Some(action);
        self
    }
}

impl RenderOnce for Banner {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let d = &look.density;
        let (ground, line, color) = self.tone.colors(&look);
        div()
            .flex()
            .flex_none()
            .items_center()
            .w_full()
            .min_h(d.control_lg)
            .gap(d.row_gap)
            .px(d.panel_padding)
            .py(d.inset_tight)
            .border_b(look.border.default)
            .border_color(line)
            .bg(ground)
            .text(&look.text.label_14)
            .text_color(look.color.text_primary)
            .child(self.tone.icon().draw(d.icon, color))
            .child(div().flex_1().min_w_0().child(self.text))
            .children(self.action)
    }
}

/// What kind of news it is. A note, a toast and a card show the same kind with the same icon and colours.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum NoteTone {
    /// A fact beside the settings, without a colour of its own.
    #[default]
    Neutral,
    Info,
    Success,
    Warning,
    Danger,
}

impl NoteTone {
    pub(crate) const fn icon(self) -> Icon {
        match self {
            Self::Neutral | Self::Info => Icon::Info,
            Self::Success => Icon::Check,
            Self::Warning => Icon::Alert,
            Self::Danger => Icon::Fault,
        }
    }

    /// The ground, the line around it and what is written on it.
    pub(crate) const fn colors(self, look: &Look) -> (Hsla, Hsla, Hsla) {
        let c = &look.color;
        match self {
            Self::Neutral => (c.surface_ground, c.line_subtle, c.text_secondary),
            Self::Info => (c.status_info_bg, c.status_info_border, c.status_info_fg),
            Self::Success => (c.status_success_bg, c.status_success_border, c.status_success_fg),
            Self::Warning => (c.status_warning_bg, c.status_warning_border, c.status_warning_fg),
            Self::Danger => (c.status_danger_bg, c.status_danger_border, c.status_danger_fg),
        }
    }
}

/// A line that stays where it matters until its cause is gone.
#[derive(IntoElement)]
pub struct Note {
    text: SharedString,
    tone: NoteTone,
    small: bool,
    action: Option<AnyElement>,
}

impl Note {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into(), tone: NoteTone::default(), small: false, action: None }
    }

    pub fn tone(mut self, tone: NoteTone) -> Self {
        self.tone = tone;
        self
    }

    /// Lower, with smaller words, where there is little room.
    pub fn small(mut self) -> Self {
        self.small = true;
        self
    }

    /// What can be done about it, at its end.
    pub fn action(mut self, action: impl IntoElement) -> Self {
        self.action = Some(action.into_any_element());
        self
    }
}

impl RenderOnce for Note {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let d = &look.density;
        let (ground, line, text) = self.tone.colors(&look);
        let icon = if self.tone == NoteTone::Success { Icon::CircleCheck } else { self.tone.icon() };
        div()
            .flex()
            .flex_none()
            .items_center()
            .gap(d.row_gap)
            .px(d.inset_wide)
            .map(|s| {
                if self.small {
                    s.min_h(d.control_sm).py(d.inset_tight).text(&look.text.copy_13)
                } else {
                    s.min_h(d.control_height).py(d.inset).text(&look.text.copy_14)
                }
            })
            .rounded(look.radius.control)
            .border(look.border.default)
            .border_color(line)
            .bg(ground)
            .text_color(text)
            .child(icon.draw(d.icon, text))
            .child(div().flex_1().min_w_0().child(self.text))
            .children(self.action)
    }
}
