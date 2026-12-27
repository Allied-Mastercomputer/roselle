//! A recording laid out over its length, to be cut and changed.

use std::rc::Rc;

use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, InteractiveElement, IntoElement, ParentElement, Pixels, RenderOnce,
    SharedString, StatefulInteractiveElement, Styled, Window, div, prelude::FluentBuilder, relative,
};

use super::media::Corner;
use super::{Act, Icon, Look, NoteTone, Styling};

/// The rows of a recording, one under the other, with the line of the moment that is shown. Every place in it is a
/// share of the recording, from 0 to 1.
#[derive(IntoElement)]
pub struct Timeline {
    position: f32,
    rows: Vec<AnyElement>,
}

impl Timeline {
    pub fn new(position: f32) -> Self {
        Self { position, rows: Vec::new() }
    }
}

impl ParentElement for Timeline {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.rows.extend(elements);
    }
}

impl RenderOnce for Timeline {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        div().relative().flex().flex_col().w_full().gap(look.density.inline_gap).children(self.rows).child(
            div().absolute().top_0().bottom_0().right_0().left(look.part.timeline_label).child(
                div()
                    .absolute()
                    .top_0()
                    .h_full()
                    .left(relative(self.position.clamp(0.0, 1.0)))
                    .w(look.border.focus)
                    .bg(look.color.status_danger_solid),
            ),
        )
    }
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

/// A stretch of a row, from one share of the recording to another: a clip with its frames, or a block with its words.
#[derive(IntoElement)]
pub struct TimelineBlock {
    id: ElementId,
    label: SharedString,
    span: (f32, f32),
    tone: Option<NoteTone>,
    media: Option<Corner>,
    selected: bool,
    act: Act,
}

impl TimelineBlock {
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        span: (f32, f32),
        act: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        let label = label.into();
        Self { id: id.into(), label, span, tone: None, media: None, selected: false, act: Rc::new(act) }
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
}

impl RenderOnce for TimelineBlock {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, act, radius) = (&look.color, self.act, look.radius.control_lg);
        let (ground, line, words) =
            self.tone.map_or((c.accent_subtle, c.accent_default, c.text_primary), |tone| tone.colors(&look));
        let (width, line) =
            if self.selected { (look.border.focus, c.accent_default) } else { (look.border.default, line) };
        let frames = self.media.is_some();
        div()
            .id(self.id)
            .debug_selector(|| self.label.to_string())
            .absolute()
            .top_0()
            .h_full()
            .left(relative(self.span.0))
            .w(relative((self.span.1 - self.span.0).max(0.0)))
            .flex()
            .items_center()
            .overflow_hidden()
            .rounded(radius)
            .bg(ground)
            .cursor_pointer()
            .tab_index(0)
            .children(self.media.map(|media| media(radius)))
            .when(!frames, |s| {
                s.child(
                    div()
                        .min_w_0()
                        .truncate()
                        .px(look.density.inset)
                        .text(&look.text.label_12_strong)
                        .text_color(words)
                        .child(self.label),
                )
            })
            .child(div().absolute().top_0().left_0().size_full().rounded(radius).border(width).border_color(line))
            .on_click(move |_: &ClickEvent, window, cx| act(window, cx))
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
