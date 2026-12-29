//! What stands on the screen while it is recorded: the person's own camera and the keys that are pressed.

use am_tokens::window::{RATIO, TextStyle};
use gpui_kit::{
    AnyElement, App, IntoElement, ParentElement, Pixels, RenderOnce, SharedString, Styled, Window, div,
    prelude::FluentBuilder,
};

use super::media::Corner;
use super::{Icon, Look, Styling, shadows};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum CameraShape {
    #[default]
    Round,
    Square,
    Wide,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum CameraSize {
    Small,
    #[default]
    Default,
    Large,
}

/// The person's own camera over the screen, from the moment it is switched on until the recording ends: what is seen
/// here is what the video shows, so it has a plain line and no shadow. The app moves its window with the pointer.
#[derive(IntoElement, Default)]
pub struct CameraBubble {
    shape: CameraShape,
    size: CameraSize,
    picture: Option<Corner>,
    state: Option<(Icon, SharedString, bool)>,
    action: Option<AnyElement>,
}

impl CameraBubble {
    pub fn new(shape: CameraShape, size: CameraSize) -> Self {
        Self { shape, size, ..Self::default() }
    }

    /// How wide and high it is, for the window around it and for the video.
    pub fn bounds(shape: CameraShape, size: CameraSize, cx: &App) -> (Pixels, Pixels) {
        let part = &Look::of(cx).part;
        let width = match size {
            CameraSize::Small => part.camera_small,
            CameraSize::Default => part.camera_default,
            CameraSize::Large => part.camera_large,
        };
        (width, if shape == CameraShape::Wide { width / RATIO.screen_ratio } else { width })
    }

    /// The picture of the camera, drawn with corners of the given radius.
    pub fn picture(mut self, picture: impl FnOnce(Pixels) -> AnyElement + 'static) -> Self {
        self.picture = Some(Box::new(picture));
        self
    }

    /// Stands in for the picture while there is none, or over it while the recording is paused.
    pub fn state(mut self, icon: Icon, label: impl Into<SharedString>) -> Self {
        self.state = Some((icon, label.into(), false));
        self
    }

    /// The same for what is wrong, with what to do about it.
    pub fn trouble(mut self, icon: Icon, label: impl Into<SharedString>, action: Option<AnyElement>) -> Self {
        self.state = Some((icon, label.into(), true));
        self.action = action;
        self
    }
}

impl RenderOnce for CameraBubble {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let (width, height) = Self::bounds(self.shape, self.size, cx);
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let radius = if self.shape == CameraShape::Round { height / 2.0 } else { look.radius.overlay };
        let over = self.picture.is_some();
        div()
            .relative()
            .flex_none()
            .w(width)
            .h(height)
            .rounded(radius)
            .bg(c.surface_overlay)
            .cursor_grab()
            .children(self.picture.map(|picture| picture(radius)))
            .children(self.state.map(|(icon, label, wrong)| {
                let color = if wrong { c.status_warning_fg } else { c.text_primary };
                div()
                    .absolute()
                    .top_0()
                    .left_0()
                    .size_full()
                    .flex()
                    .flex_col()
                    .items_center()
                    .justify_center()
                    .gap(d.inline_gap)
                    .p(d.panel_padding)
                    .rounded(radius)
                    .when(over, |s| s.bg(c.surface_overlay.opacity(look.opacity.veil)))
                    .text(&look.text.label_12)
                    .text_color(color)
                    .text_center()
                    .child(icon.draw(d.icon_xl, color))
                    .child(label)
                    .children(self.action)
            }))
            .child(
                div()
                    .absolute()
                    .top_0()
                    .left_0()
                    .size_full()
                    .rounded(radius)
                    .border(look.border.focus)
                    .border_color(c.text_primary),
            )
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum KeySize {
    Small,
    #[default]
    Medium,
    Large,
}

/// What was just pressed, over the screen and in the video: keys held together on one ground with the last one filled, or
/// words that were typed. It has no ground beyond that.
#[derive(IntoElement)]
pub struct KeyPress {
    keys: Vec<SharedString>,
    text: Option<SharedString>,
    count: u32,
    size: KeySize,
    scale: f32,
}

impl KeyPress {
    pub fn keys(keys: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        let keys = keys.into_iter().map(Into::into).collect();
        Self { keys, text: None, count: 1, size: KeySize::default(), scale: 1.0 }
    }

    pub fn typed(text: impl Into<SharedString>) -> Self {
        Self { keys: Vec::new(), text: Some(text.into()), count: 1, size: KeySize::default(), scale: 1.0 }
    }

    /// How often the same was pressed.
    pub fn count(mut self, count: u32) -> Self {
        self.count = count;
        self
    }

    pub fn size(mut self, size: KeySize) -> Self {
        self.size = size;
        self
    }

    /// How many times as large as its size says, for one that is made larger or smaller by hand.
    pub fn scale(mut self, scale: f32) -> Self {
        self.scale = scale;
        self
    }
}

impl RenderOnce for KeyPress {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let (words, narrowest, side, edge) = match self.size {
            KeySize::Small => (&look.text.label_14_strong, d.control_sm, d.inset, d.inset_tight),
            KeySize::Medium => (&look.text.heading_20, d.control_lg, d.inset_wide, d.inset_tight),
            KeySize::Large => (&look.text.heading_32, look.part.shell_header, d.panel_padding, d.inset),
        };
        let by = self.scale;
        let words = TextStyle { size: words.size * by, line_height: words.line_height * by, ..*words };
        let last = self.keys.len().saturating_sub(1);
        let cap = || {
            div()
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .min_w(narrowest * by)
                .px(side * by)
                .py(edge * by)
                .whitespace_nowrap()
        };
        div()
            .flex()
            .flex_none()
            .items_center()
            .gap(d.inline_gap * by)
            .p(d.inset * by)
            .rounded(look.radius.overlay * by)
            .bg(c.surface_overlay)
            .shadow(shadows(look.elevation.menu))
            .text(&words)
            .text_color(c.text_primary)
            .children(self.keys.into_iter().enumerate().map(|(i, key)| {
                let (ground, color) =
                    if i == last { (c.text_primary, c.text_inverse) } else { (c.surface_active, c.text_primary) };
                cap().rounded(look.radius.control * by).bg(ground).text_color(color).child(key)
            }))
            .children(self.text.map(|text| cap().child(text)))
            .when(self.count > 1, |s| s.child(cap().child(format!("× {}", self.count))))
    }
}
