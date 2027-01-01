//! The floating bar of tools.

use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, InteractiveElement, IntoElement, MouseButton, MouseDownEvent,
    ParentElement, Pixels, RenderOnce, SharedString, StatefulInteractiveElement, Styled, Transformation, Window, div,
    percentage, prelude::FluentBuilder,
};

use gpui_kit::FontFeatures;

use super::hint::{HintSide, hint, hinted, tells_a_cut};
use super::{Act, Change, Icon, Look, Styling, found_by, shadows};

/// Controls side by side, or one below the other, over whatever is behind.
#[derive(IntoElement, Default)]
pub struct Toolbar {
    children: Vec<AnyElement>,
    framed: bool,
    upright: bool,
}

impl Toolbar {
    pub fn new() -> Self {
        Self::default()
    }

    /// How long a bar of nothing but tools is, with `rules` between its groups, to know beforehand whether it fits.
    pub fn length(tools: u16, rules: u16, look: &Look) -> Pixels {
        let d = &look.density;
        let (tools, rules) = (f32::from(tools), f32::from(rules));
        d.inset * 2.0
            + d.control_lg * tools
            + (look.border.default + d.inline_gap * 2.0) * rules
            + d.inline_gap * (tools + rules - 1.0).max(0.0)
    }

    /// In one column; its groups are parted by a `ToolbarRule`.
    pub fn upright(mut self) -> Self {
        self.upright = true;
        self
    }

    /// With a line around it instead of its shadow, for a window that is just as large as the bar.
    pub fn framed(mut self) -> Self {
        self.framed = true;
        self
    }
}

impl ParentElement for Toolbar {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Toolbar {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let d = &look.density;
        div()
            .occlude()
            .min_w_0()
            .flex()
            .when(self.upright, Styled::flex_col)
            .items_center()
            .gap(d.inline_gap)
            .p(d.inset)
            .rounded(look.radius.overlay)
            .bg(look.color.surface_overlay)
            .map(|s| {
                if self.framed {
                    s.border(look.border.default).border_color(look.color.line_strong)
                } else {
                    s.shadow(shadows(look.elevation.menu))
                }
            })
            .children(self.children)
    }
}

/// Where a toolbar is taken hold of to move it off what it covers; it stands first.
#[derive(IntoElement)]
pub struct ToolbarGrip {
    press: Change<MouseDownEvent>,
    upright: bool,
}

impl ToolbarGrip {
    /// `press` is told where the mouse took hold; the app moves the toolbar with it until the button is let go.
    pub fn new(press: impl Fn(&MouseDownEvent, &mut Window, &mut App) + 'static) -> Self {
        Self { press: std::rc::Rc::new(press), upright: false }
    }

    /// For an upright toolbar.
    pub fn upright(mut self) -> Self {
        self.upright = true;
        self
    }
}

impl RenderOnce for ToolbarGrip {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        div()
            .id("toolbar-grip")
            .flex()
            .flex_none()
            .items_center()
            .h(if self.upright { d.control_xs } else { d.control_lg })
            .cursor_grab()
            .child(
                Icon::Grip
                    .draw(d.icon, c.text_tertiary)
                    .when(self.upright, |icon| icon.with_transformation(Transformation::rotate(percentage(0.25)))),
            )
            .on_mouse_down(MouseButton::Left, move |event, window, cx| (self.press)(event, window, cx))
    }
}

#[derive(IntoElement)]
pub struct ToolbarSeparator;

impl RenderOnce for ToolbarSeparator {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let d = &look.density;
        div().flex_none().mx(d.inline_gap).w(look.border.default).h(d.icon_xl).bg(look.color.line_subtle)
    }
}

/// A few words between the tools, as high as they are: what is in hand, or what to press next. Where the bar has no room
/// for all of them they are cut, before any tool gives way, and shown whole when pointed at.
#[derive(IntoElement)]
pub struct ToolbarNote(SharedString);

impl ToolbarNote {
    pub fn new(words: impl Into<SharedString>) -> Self {
        Self(words.into())
    }
}

impl RenderOnce for ToolbarNote {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let id = SharedString::from(format!("note {}", self.0));
        let cut = window.use_keyed_state(ElementId::from(id.clone()), cx, |_, _| false);
        let whole = cut.read(cx).then(|| hint(self.0.clone(), Vec::new()));
        let look = Look::of(cx);
        let d = &look.density;
        div()
            .id(id)
            .flex()
            .min_w_0()
            .items_center()
            .h(d.control_lg)
            .px(d.inset)
            .text(&look.text.label_13)
            .text_color(look.color.text_secondary)
            .when_some(whole, StatefulInteractiveElement::tooltip)
            .child(div().relative().min_w_0().truncate().child(tells_a_cut(self.0.clone(), cut)).child(self.0))
    }
}

/// The line between two groups of an upright toolbar.
#[derive(IntoElement)]
pub struct ToolbarRule;

impl RenderOnce for ToolbarRule {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let d = &look.density;
        div().flex_none().my(d.inline_gap).h(look.border.default).w(d.icon_xl).bg(look.color.line_subtle)
    }
}

/// Digits of one width, so a running clock stands still.
fn even_digits() -> FontFeatures {
    FontFeatures(std::sync::Arc::new(vec![("tnum".to_owned(), 1)]))
}

/// What is going on, such as the time of a recording.
#[derive(IntoElement)]
pub struct ToolbarStatus {
    pub live: bool,
    pub value: SharedString,
    pub detail: SharedString,
}

impl RenderOnce for ToolbarStatus {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        div()
            .flex()
            .flex_none()
            .items_center()
            .gap(d.row_gap)
            .px(d.inset)
            .child(div().flex_none().size(d.indicator).rounded(look.radius.pill).bg(if self.live {
                c.status_danger_solid
            } else {
                c.line_input
            }))
            .child(
                div()
                    .text(&look.text.heading_16)
                    .text_color(c.text_primary)
                    .font_features(even_digits())
                    .child(self.value),
            )
            .child(div().text(&look.text.copy_13).text_color(c.text_secondary).whitespace_nowrap().child(self.detail))
    }
}

/// What a `ToolbarStatus` says, for an upright toolbar: the lamp with the time below.
#[derive(IntoElement)]
pub struct ToolbarTime {
    pub live: bool,
    pub value: SharedString,
}

impl RenderOnce for ToolbarTime {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        div()
            .flex()
            .flex_none()
            .flex_col()
            .items_center()
            .gap(d.inline_gap)
            .py(d.inset_tight)
            .child(div().size(d.indicator).rounded(look.radius.pill).bg(if self.live {
                c.status_danger_solid
            } else {
                c.line_input
            }))
            .child(
                div()
                    .text(&look.text.label_13_strong)
                    .text_color(c.text_primary)
                    .font_features(even_digits())
                    .child(self.value),
            )
    }
}

/// How a tool stands.
#[derive(Clone, Copy, PartialEq, Eq)]
enum ToolState {
    /// It acts, and is neither on nor off.
    Plain,
    On,
    Off,
}

/// One tool. It may stay pressed.
#[derive(IntoElement)]
pub struct ToolButton {
    id: ElementId,
    icon: Icon,
    label: SharedString,
    show_label: bool,
    state: ToolState,
    disabled: bool,
    keys: Vec<SharedString>,
    side: Option<HintSide>,
    act: Act,
}

impl ToolButton {
    pub fn new(
        id: impl Into<ElementId>,
        icon: Icon,
        label: impl Into<SharedString>,
        act: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        let act = std::rc::Rc::new(act);
        Self {
            id: id.into(),
            icon,
            label: label.into(),
            show_label: false,
            state: ToolState::Plain,
            disabled: false,
            keys: Vec::new(),
            side: None,
            act,
        }
    }

    pub fn show_label(mut self) -> Self {
        self.show_label = true;
        self
    }

    pub fn pressed(mut self, pressed: bool) -> Self {
        self.state = if pressed { ToolState::On } else { ToolState::Plain };
        self
    }

    /// Where its name is told; without it, at the pointer. In an upright bar that is the side away from the edge.
    pub fn hint_side(mut self, side: HintSide) -> Self {
        self.side = Some(side);
        self
    }

    /// The keys that do the same, held together. They are told with its name while it is pointed at.
    pub fn keys(mut self, keys: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.keys = keys.into_iter().map(Into::into).collect();
        self
    }

    /// It turns something on and off: on, it is pressed; off, its icon is struck through.
    pub fn switch(mut self, on: bool) -> Self {
        self.state = if on { ToolState::On } else { ToolState::Off };
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

impl RenderOnce for ToolButton {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, act) = (&look.color, &look.density, self.act);
        let on = self.state == ToolState::On;
        let icon = match self.state {
            ToolState::On => self.icon.draw(d.icon, c.text_link),
            ToolState::Off => self.icon.draw_off(d.icon, c.text_secondary),
            ToolState::Plain => self.icon.draw(d.icon, c.text_primary),
        };
        let told = (!self.show_label || !self.keys.is_empty()).then(|| (self.label.clone(), self.keys));
        hinted(div().id(self.id), told, self.side)
            .debug_selector(|| found_by(&self.label, self.disabled))
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .rounded(look.radius.control)
            .text_color(if self.state == ToolState::Off { c.text_secondary } else { c.text_primary })
            .map(|s| {
                if self.show_label {
                    s.flex_col()
                        .gap(d.inline_gap)
                        .min_w(look.part.shell_header)
                        .px(d.inset)
                        .py(d.inset_tight)
                        .text(&look.text.label_12)
                        .whitespace_nowrap()
                } else {
                    s.size(d.control_lg)
                }
            })
            .when(on, |s| s.bg(c.surface_active))
            .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
            .child(icon)
            .when(self.show_label, |s| s.child(self.label))
            .map(|s| {
                if self.disabled {
                    return s.opacity(look.opacity.disabled);
                }
                s.cursor_pointer()
                    .tab_index(0)
                    .when(!on, |s| s.hover(|s| s.bg(c.surface_active.opacity(look.opacity.wash))))
                    .active(|s| s.bg(c.surface_active))
                    .on_click(move |_: &ClickEvent, window, cx| act(window, cx))
            })
    }
}
