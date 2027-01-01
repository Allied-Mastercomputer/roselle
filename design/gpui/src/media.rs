//! Pictures the person made, and the frame around what is being captured.

use std::time::Duration;

use gpui_kit::{
    Animation, AnimationExt, AnyElement, App, Bounds, ClickEvent, Div, ElementId, Entity, InteractiveElement,
    IntoElement, ParentElement, Pixels, RenderOnce, SharedString, StatefulInteractiveElement, Styled, Window, canvas,
    div, prelude::FluentBuilder, pulsating_between, relative,
};

use am_tokens::window::RATIO;

use super::hint::hint;
use super::{Act, Badge, Change, Icon, Look, Styling};

/// Draws a picture with corners of the given radius: GPUI cuts what is inside a frame along a straight edge, so the
/// picture rounds itself, as in `|corner| img(path).size_full().rounded(corner).into_any_element()`.
pub(crate) type Corner = Box<dyn FnOnce(Pixels) -> AnyElement>;

/// A small picture with its name. A click acts at once, or picks it where a double click opens it, as in a folder. A
/// name too long for it is cut in the middle, since files of one kind differ at the end; pointed at, it is shown whole.
#[derive(IntoElement)]
pub struct MediaTile {
    id: ElementId,
    media: Corner,
    tag: Option<SharedString>,
    badge: Option<Badge>,
    title: SharedString,
    detail: Option<SharedString>,
    state: TileState,
    pale: bool,
    open: Option<Act>,
    point: Option<Change<bool>>,
    act: Act,
}

/// How a tile stands.
#[derive(Clone, Copy, PartialEq, Eq)]
enum TileState {
    Plain,
    Selected,
    Disabled,
}

impl MediaTile {
    pub fn new(
        id: impl Into<ElementId>,
        media: impl FnOnce(Pixels) -> AnyElement + 'static,
        title: impl Into<SharedString>,
        act: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        let media = Box::new(media);
        let act = std::rc::Rc::new(act);
        Self {
            id: id.into(),
            media,
            tag: None,
            badge: None,
            title: title.into(),
            detail: None,
            state: TileState::Plain,
            pale: false,
            open: None,
            point: None,
            act,
        }
    }

    pub fn tag(mut self, tag: impl Into<SharedString>) -> Self {
        self.tag = Some(tag.into());
        self
    }

    /// Its state, when there is something to know before it is opened.
    pub fn badge(mut self, badge: Badge) -> Self {
        self.badge = Some(badge.small());
        self
    }

    pub fn detail(mut self, detail: impl Into<SharedString>) -> Self {
        self.detail = Some(detail.into());
        self
    }

    pub fn selected(mut self, selected: bool) -> Self {
        self.state = if selected { TileState::Selected } else { TileState::Plain };
        self
    }

    /// What it shows is switched off: the picture steps back, and it can still be pressed.
    pub fn pale(mut self, pale: bool) -> Self {
        self.pale = pale;
        self
    }

    pub fn disabled(mut self) -> Self {
        self.state = TileState::Disabled;
        self
    }

    /// Told when the pointer comes and goes, as for a picture that moves only then.
    pub fn on_point(mut self, change: impl Fn(&bool, &mut Window, &mut App) + 'static) -> Self {
        self.point = Some(std::rc::Rc::new(change));
        self
    }

    /// The double click; its second press does not pick again.
    pub fn on_open(mut self, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.open = Some(std::rc::Rc::new(act));
        self
    }
}

/// Lies under a line of `text` and tells `cut` whether the line is wider than its place.
fn tells_a_cut(text: SharedString, cut: Entity<bool>) -> impl IntoElement {
    canvas(
        move |bounds, window, cx| {
            let style = window.text_style();
            let (size, run) = (style.font_size.to_pixels(window.rem_size()), style.to_run(text.len()));
            let now = window.text_system().shape_line(text, size, &[run], None).width() > bounds.size.width;
            if now != *cut.read(cx) {
                cut.update(cx, |cut, cx| {
                    *cut = now;
                    cx.notify();
                });
            }
        },
        |_, (), _, _| {},
    )
    .absolute()
    .top_0()
    .left_0()
    .size_full()
}

impl RenderOnce for MediaTile {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let cut = window.use_keyed_state((self.id.clone(), "cut"), cx, |_, _| false);
        let whole = cut.read(cx).then(|| hint(self.title.clone(), Vec::new()));
        let measure = tells_a_cut(self.title.clone(), cut);
        let look = Look::of(cx);
        let (c, d, act, open) = (&look.color, &look.density, self.act, self.open);
        let (line, color) = if self.state == TileState::Selected {
            (look.border.focus, c.accent_default)
        } else {
            (look.border.default, c.line_strong)
        };
        let tick = div()
            .absolute()
            .top(d.inset)
            .right(d.inset)
            .flex()
            .items_center()
            .justify_center()
            .size(d.icon_lg)
            .rounded(look.radius.pill)
            .bg(c.accent_default)
            .child(Icon::Check.draw(d.icon_sm, c.text_on_accent));
        div()
            .id(self.id)
            .debug_selector(|| self.title.to_string())
            .flex()
            .flex_col()
            .min_w_0()
            .gap(d.inline_gap)
            .rounded(look.radius.control_lg)
            .child(
                div()
                    .relative()
                    .w_full()
                    .overflow_hidden()
                    .rounded(look.radius.control_lg)
                    .bg(c.surface_sunken)
                    .child(
                        div()
                            .w_full()
                            .aspect_ratio(RATIO.media_ratio)
                            .when(self.pale, |s| s.opacity(look.opacity.disabled))
                            .child((self.media)(look.radius.control_lg)),
                    )
                    .child(
                        div()
                            .absolute()
                            .top_0()
                            .left_0()
                            .size_full()
                            .rounded(look.radius.control_lg)
                            .border(line)
                            .border_color(color),
                    )
                    .children(
                        self.tag
                            .map(|tag| div().absolute().bottom(d.inset).left(d.inset).child(Badge::new(tag).small())),
                    )
                    .children(self.badge.map(|badge| div().absolute().top(d.inset).left(d.inset).child(badge)))
                    .when(self.state == TileState::Selected, |s| s.child(tick)),
            )
            .child(
                div()
                    .relative()
                    .w_full()
                    .overflow_hidden()
                    .whitespace_nowrap()
                    .text_ellipsis_middle()
                    .text(&look.text.label_13_strong)
                    .text_color(c.text_primary)
                    .child(measure)
                    .child(self.title),
            )
            .when_some(whole, StatefulInteractiveElement::tooltip)
            .children(self.detail.map(|text| {
                div().w_full().truncate().text(&look.text.copy_13).text_color(c.text_secondary).child(text)
            }))
            .map(|s| {
                if self.state == TileState::Disabled {
                    return s.opacity(look.opacity.disabled);
                }
                s.cursor_pointer()
                    .tab_index(0)
                    .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                    .when_some(self.point, |s, point| s.on_hover(move |over, window, cx| point(over, window, cx)))
                    .on_click(move |event: &ClickEvent, window, cx| match &open {
                        Some(open) if event.click_count() > 1 => open(window, cx),
                        _ => act(window, cx),
                    })
            })
    }
}

/// Stands in a tile where a picture is not there yet, or cannot be, as for a window that is minimised.
#[derive(IntoElement)]
pub struct MediaPlaceholder {
    icon: Icon,
    busy: bool,
}

impl MediaPlaceholder {
    pub fn new(icon: Icon) -> Self {
        Self { icon, busy: false }
    }

    /// The picture is on its way: the icon goes dim and bright again. Leave it off for someone who wants no motion.
    pub fn busy(mut self, busy: bool) -> Self {
        self.busy = busy;
        self
    }
}

/// Dims and brightens what it is given, again and again, for as long as it is shown.
fn pulse(what: Div, low: f32) -> impl IntoElement {
    let beat = Animation::new(PULSE).repeat().with_easing(pulsating_between(low, 1.0));
    what.with_animation("pulse", beat, Styled::opacity)
}

/// One time down and up again.
const PULSE: Duration = Duration::from_secs(2);

/// Stands in for what is being loaded, and fills the place it is given.
#[derive(IntoElement, Default)]
pub struct Skeleton {
    calm: bool,
}

impl Skeleton {
    pub fn new() -> Self {
        Self::default()
    }

    /// Without motion.
    pub fn calm(mut self, calm: bool) -> Self {
        self.calm = calm;
        self
    }
}

impl RenderOnce for Skeleton {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let block = div().size_full().rounded(look.radius.control).bg(look.color.surface_selected);
        if self.calm { block.into_any_element() } else { pulse(block, look.opacity.disabled).into_any_element() }
    }
}

impl RenderOnce for MediaPlaceholder {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        div()
            .flex()
            .items_center()
            .justify_center()
            .size_full()
            .rounded(look.radius.control_lg)
            .bg(look.color.surface_sunken)
            .child({
                let icon = div().flex().child(self.icon.draw(look.density.icon_xl, look.color.text_tertiary));
                if self.busy { pulse(icon, look.opacity.disabled).into_any_element() } else { icon.into_any_element() }
            })
    }
}

/// The frame around what is captured. Everything outside it can be shaded.
#[derive(IntoElement)]
pub struct SelectionFrame {
    bounds: Bounds<Pixels>,
    live: bool,
    handles: bool,
    shade: bool,
}

impl SelectionFrame {
    pub fn new(bounds: Bounds<Pixels>) -> Self {
        Self { bounds, live: false, handles: false, shade: false }
    }

    /// A recording runs inside it.
    pub fn live(mut self, live: bool) -> Self {
        self.live = live;
        self
    }

    pub fn handles(mut self, handles: bool) -> Self {
        self.handles = handles;
        self
    }

    pub fn shade(mut self) -> Self {
        self.shade = true;
        self
    }
}

impl RenderOnce for SelectionFrame {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, side) = (&look.color, look.density.inset);
        let (left, top) = (self.bounds.origin.x, self.bounds.origin.y);
        let (width, height) = (self.bounds.size.width, self.bounds.size.height);
        let (right, bottom) = (left + width, top + height);
        let line = look.border.focus;
        let shades = [
            div().top_0().left_0().w_full().h(top),
            div().top(bottom).left_0().w_full().bottom_0(),
            div().top(top).left_0().w(left).h(height),
            div().top(top).left(right).right_0().h(height),
        ];
        let ends = [0.0, 0.5, 1.0];
        let places = ends.into_iter().flat_map(|y| ends.map(|x| (x, y))).filter(|place| *place != (0.5, 0.5));
        div()
            .absolute()
            .top_0()
            .left_0()
            .size_full()
            .when(self.shade, |s| s.children(shades.map(|part| part.absolute().bg(c.surface_scrim))))
            .child(
                div()
                    .absolute()
                    .left(left - line)
                    .top(top - line)
                    .w(width + line + line)
                    .h(height + line + line)
                    .border(line)
                    .border_color(if self.live { c.status_danger_solid } else { c.accent_default }),
            )
            .when(self.handles, |s| {
                s.child(div().absolute().left(left).top(top).w(width).h(height).children(places.map(|(x, y)| {
                    div()
                        .absolute()
                        .left(relative(x))
                        .top(relative(y))
                        .ml(-side / 2.0)
                        .mt(-side / 2.0)
                        .size(side)
                        .rounded(look.radius.pill)
                        .bg(c.accent_default)
                })))
            })
    }
}
/// The magnifier beside the pointer while a region is picked: the screen around the pointer, with a cross on the very
/// point, and a reading under it, such as the place or the colour.
#[derive(IntoElement)]
pub struct Loupe {
    media: Corner,
    reading: SharedString,
}

impl Loupe {
    /// `media` is drawn with the given radius at its two upper corners.
    pub fn new(media: impl FnOnce(Pixels) -> AnyElement + 'static, reading: impl Into<SharedString>) -> Self {
        Self { media: Box::new(media), reading: reading.into() }
    }
}

impl RenderOnce for Loupe {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, part, line) = (&look.color, &look.part, look.border.default);
        div()
            .flex()
            .flex_col()
            .w(part.loupe_width)
            .overflow_hidden()
            .rounded(look.radius.card)
            .border(line)
            .border_color(c.line_strong)
            .bg(c.surface_overlay)
            .child(
                div()
                    .relative()
                    .w_full()
                    .h(part.loupe_height)
                    .overflow_hidden()
                    .child((self.media)(look.radius.card))
                    .child(div().absolute().top_0().h_full().left(relative(0.5)).w(line).bg(c.accent_default))
                    .child(div().absolute().left_0().w_full().top(relative(0.5)).h(line).bg(c.accent_default)),
            )
            .child(
                div()
                    .py(look.density.inset_tight)
                    .text_center()
                    .text(&look.text.label_12_mono)
                    .text_color(c.text_primary)
                    .child(self.reading),
            )
    }
}
