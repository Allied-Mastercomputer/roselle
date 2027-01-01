//! Buttons. In one place only one button has a filled ground: the main one.

use gpui_kit::{
    App, ClickEvent, ElementId, Hsla, InteractiveElement, IntoElement, ParentElement, Pixels, RenderOnce, SharedString,
    StatefulInteractiveElement, Styled, Svg, Window, div, prelude::FluentBuilder,
};

use super::hint::{HintSide, hinted};
use super::{Act, Icon, Look, Styling, found_by};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum Tone {
    /// The main action of its place.
    #[default]
    Primary,
    Secondary,
    Ghost,
    Link,
    /// The main action of a window whose ground is full of pictures, where it must be found at once.
    Accent,
    /// Starts or stops a recording, and nothing else.
    Danger,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum ButtonSize {
    Small,
    #[default]
    Default,
    Large,
    /// The one thing a window is opened for.
    ExtraLarge,
}

/// What is seen of a button's label.
#[derive(Clone, Copy, Default, PartialEq, Eq)]
enum Face {
    #[default]
    Label,
    /// Only the icon; the label is told to screen readers and on hover.
    Icon,
    /// The label with an arrow down after it.
    Menu,
}

#[derive(IntoElement)]
pub struct Button {
    id: ElementId,
    label: Option<SharedString>,
    icon: Option<Icon>,
    tone: Tone,
    size: ButtonSize,
    face: Face,
    draw: fn(Icon, Pixels, Hsla) -> Svg,
    keys: Vec<SharedString>,
    side: Option<HintSide>,
    disabled: bool,
    wide: bool,
    act: Option<Act>,
}

impl Button {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: Some(label.into()),
            icon: None,
            tone: Tone::default(),
            size: ButtonSize::default(),
            face: Face::default(),
            draw: Icon::draw,
            keys: Vec::new(),
            side: None,
            disabled: false,
            wide: false,
            act: None,
        }
    }

    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Its icon struck through: what it turns on and off is off.
    pub fn off(mut self, off: bool) -> Self {
        self.draw = if off { Icon::draw_off } else { Icon::draw };
        self
    }

    pub fn icon_only(mut self, icon: Icon) -> Self {
        self.face = Face::Icon;
        self.icon(icon)
    }

    /// Where its hint stands; without it the hint stands at the pointer.
    pub fn hint_side(mut self, side: HintSide) -> Self {
        self.side = Some(side);
        self
    }

    /// The keys that do the same, held together. They are told while it is pointed at.
    pub fn keys(mut self, keys: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.keys = keys.into_iter().map(Into::into).collect();
        self
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn size(mut self, size: ButtonSize) -> Self {
        self.size = size;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Takes the whole width it is given.
    pub fn wide(mut self) -> Self {
        self.wide = true;
        self
    }

    /// It opens a menu: an arrow down stands after the label.
    pub fn opens(mut self) -> Self {
        self.face = Face::Menu;
        self
    }

    pub fn on_click(mut self, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.act = Some(std::rc::Rc::new(act));
        self
    }
}

/// Ground, text, ground under the pointer and ground while pressed.
fn paint(tone: Tone, look: &Look) -> (Hsla, Hsla, Hsla, Hsla) {
    let (c, o) = (&look.color, &look.opacity);
    let clear = gpui_kit::transparent_black();
    match tone {
        Tone::Primary => {
            (c.text_primary, c.text_inverse, c.text_primary.opacity(o.hover), c.text_primary.opacity(o.pressed))
        }
        Tone::Secondary => (c.surface_ground, c.text_primary, c.surface_hover, c.surface_active),
        Tone::Ghost => (clear, c.text_secondary, c.surface_active.opacity(o.wash), c.surface_active),
        Tone::Link => (clear, c.text_link, clear, clear),
        Tone::Accent => (c.accent_default, c.text_on_accent, c.accent_strong, c.accent_strong.opacity(o.hover)),
        Tone::Danger => (
            c.status_danger_solid,
            c.status_danger_on_solid,
            c.status_danger_solid.opacity(o.hover),
            c.status_danger_solid.opacity(o.pressed),
        ),
    }
}

impl RenderOnce for Button {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (d, link) = (&look.density, self.tone == Tone::Link);
        let (ground, text, hover, pressed) = paint(self.tone, &look);
        let (height, padding, radius, words) = match self.size {
            ButtonSize::Small => (d.control_sm, d.control_padding_sm, look.radius.control, &look.text.button_13),
            ButtonSize::Default => (d.control_height, d.control_padding, look.radius.control, &look.text.button_13),
            ButtonSize::Large => (d.control_lg, d.control_padding_lg, look.radius.control_lg, &look.text.button_14),
            ButtonSize::ExtraLarge => {
                (look.part.shell_header, d.card_padding, look.radius.control_lg, &look.text.button_16)
            }
        };
        // what is only there when it is needed speaks a little lower
        let words = match (self.tone, self.size) {
            (Tone::Ghost, ButtonSize::Small | ButtonSize::Default) => &look.text.label_13,
            (Tone::Ghost, ButtonSize::Large) => &look.text.label_14,
            _ => words,
        };
        let label = self.label.unwrap_or_default();
        let bare = self.face == Face::Icon;
        let told = (bare || !self.keys.is_empty()).then(|| (label.clone(), self.keys));
        hinted(div().id(self.id), told, self.side)
            .debug_selector(|| found_by(&label, self.disabled))
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .gap(d.inline_gap)
            .rounded(radius)
            .bg(ground)
            .text(words)
            .text_color(text)
            .whitespace_nowrap()
            .when(!link, |b| b.h(height))
            .when(bare, |b| b.w(height))
            .when(!link && !bare, |b| b.px(padding))
            .when(self.wide, |b| b.flex_1().min_w_0())
            .when(self.tone == Tone::Secondary, |b| b.border(look.border.default).border_color(look.color.line_subtle))
            .when(self.disabled, |b| b.opacity(look.opacity.disabled))
            .when(!self.disabled, |b| {
                b.cursor_pointer().hover(|s| if link { s.underline() } else { s.bg(hover) }).active(|s| s.bg(pressed))
            })
            .focus_visible(|s| s.border(look.border.focus).border_color(look.color.line_focus))
            .tab_index(0)
            .children(self.icon.map(|icon| (self.draw)(icon, d.icon, text)))
            .when(!bare, |b| b.child(label))
            .when(self.face == Face::Menu, |b| b.child(Icon::ChevronDown.draw(d.icon, text)))
            .when_some(self.act.filter(|_| !self.disabled), |b, act| {
                b.on_click(move |_: &ClickEvent, window, cx| act(window, cx))
            })
    }
}

/// One of the few things the app is for, with its hotkey inside.
#[derive(IntoElement)]
pub struct ActionTile {
    id: ElementId,
    icon: Icon,
    label: SharedString,
    hint: SharedString,
    primary: bool,
    /// The icon has the colour of a recording.
    live: bool,
    act: Act,
}

impl ActionTile {
    pub fn new(
        id: impl Into<ElementId>,
        icon: Icon,
        label: impl Into<SharedString>,
        hint: impl Into<SharedString>,
        act: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        let (label, hint) = (label.into(), hint.into());
        Self { id: id.into(), icon, label, hint, primary: false, live: false, act: std::rc::Rc::new(act) }
    }

    pub fn primary(mut self) -> Self {
        self.primary = true;
        self
    }

    pub fn live(mut self) -> Self {
        self.live = true;
        self
    }
}

impl RenderOnce for ActionTile {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let d = &look.density;
        let tone = if self.primary { Tone::Primary } else { Tone::Secondary };
        let (ground, text, hover, pressed) = paint(tone, &look);
        let icon = if self.live { look.color.status_danger_fg } else { text };
        let act = self.act;
        div()
            .id(self.id)
            .debug_selector(|| self.label.to_string())
            .flex()
            .flex_col()
            .flex_1()
            .min_w_0()
            .items_center()
            .justify_center()
            .gap(d.inline_gap)
            .py(d.inset_wide)
            .rounded(look.radius.control_lg)
            .bg(ground)
            .text_color(text)
            .cursor_pointer()
            .when(!self.primary, |b| b.border(look.border.default).border_color(look.color.line_subtle))
            .hover(|s| s.bg(hover))
            .active(|s| s.bg(pressed))
            .focus_visible(|s| s.border(look.border.focus).border_color(look.color.line_focus))
            .tab_index(0)
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(d.row_gap)
                    .text(&look.text.button_16)
                    .child(self.icon.draw(d.icon_lg, icon))
                    .child(self.label),
            )
            .child(div().text(&look.text.label_12).child(self.hint))
            .on_click(move |_: &ClickEvent, window, cx| act(window, cx))
    }
}
