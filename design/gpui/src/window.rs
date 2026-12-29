//! The parts of a window: its frame, title bar, bars of controls and places.

use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, InteractiveElement, IntoElement, MouseButton, ParentElement, RenderOnce,
    SharedString, StatefulInteractiveElement, Styled, Window, WindowControlArea, div, prelude::FluentBuilder,
};

use super::{Act, Change, Icon, Look, Styling};

/// Everything inside a window.
#[derive(IntoElement, Default)]
pub struct WindowFrame(Vec<AnyElement>);

impl WindowFrame {
    pub fn new() -> Self {
        Self::default()
    }
}

impl ParentElement for WindowFrame {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.0.extend(elements);
    }
}

impl RenderOnce for WindowFrame {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        div()
            .flex()
            .flex_col()
            .size_full()
            .overflow_hidden()
            .bg(look.color.surface_ground)
            .text(&look.text.copy_14)
            .text_color(look.color.text_primary)
            .relative()
            .children(self.0)
    }
}

/// The name of the window and the ways out of it. The window is moved by it.
#[derive(IntoElement)]
pub struct TitleBar {
    icon: Option<AnyElement>,
    title: SharedString,
    status: Option<AnyElement>,
    actions: Vec<AnyElement>,
    minimize: Option<Act>,
    maximize: Option<Act>,
    close: Act,
}

impl TitleBar {
    pub fn new(title: impl Into<SharedString>, close: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        let close = std::rc::Rc::new(close);
        Self {
            icon: None,
            title: title.into(),
            status: None,
            actions: Vec::new(),
            minimize: None,
            maximize: None,
            close,
        }
    }

    /// The app's mark, before the title.
    pub fn icon(mut self, icon: impl IntoElement) -> Self {
        self.icon = Some(icon.into_any_element());
        self
    }

    /// Stands right behind the title.
    pub fn status(mut self, status: impl IntoElement) -> Self {
        self.status = Some(status.into_any_element());
        self
    }

    pub fn action(mut self, action: impl IntoElement) -> Self {
        self.actions.push(action.into_any_element());
        self
    }

    pub fn minimize(mut self, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.minimize = Some(std::rc::Rc::new(act));
        self
    }

    /// Fills the screen with the window, or takes it back.
    pub fn maximize(mut self, act: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.maximize = Some(std::rc::Rc::new(act));
        self
    }
}

impl RenderOnce for TitleBar {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let caption = |id: &'static str, icon: Icon, danger: bool, act: Act| {
            let (ground, mark) = if danger {
                (c.status_danger_solid, c.status_danger_on_solid)
            } else {
                (c.surface_hover, c.text_primary)
            };
            let pressed = if danger { c.status_danger_solid.opacity(look.opacity.pressed) } else { c.surface_active };
            div()
                .id(id)
                .debug_selector(|| format!("window-{id}"))
                .occlude()
                .group(id)
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .h_full()
                .w(look.part.shell_header)
                .hover(|s| s.bg(ground))
                .active(|s| s.bg(pressed))
                .child(icon.draw(d.icon, c.text_secondary).group_hover(id, |s| s.text_color(mark)))
                .on_mouse_down(MouseButton::Left, |_, _, cx| cx.stop_propagation())
                .on_click(move |_: &ClickEvent, window, cx| act(window, cx))
        };
        div()
            .id("title-bar")
            .flex()
            .flex_none()
            .items_center()
            .gap(d.row_gap)
            .h(look.part.shell_header)
            .pl(d.panel_padding)
            .border_b(look.border.default)
            .border_color(c.line_subtle)
            // Windows moves a window by its drag area, every other system by the call.
            .window_control_area(WindowControlArea::Drag)
            .on_mouse_down(MouseButton::Left, |_, window, _| window.start_window_move())
            .children(self.icon)
            .child(div().min_w_0().truncate().text(&look.text.label_13_strong).child(self.title))
            .children(self.status)
            .child(
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .h_full()
                    .ml_auto()
                    .when(!self.actions.is_empty(), |s| {
                        s.child(
                            div()
                                .occlude()
                                .flex()
                                .items_center()
                                .gap(d.inline_gap)
                                .pr(d.inset)
                                .on_mouse_down(MouseButton::Left, |_, _, cx| cx.stop_propagation())
                                .children(self.actions),
                        )
                    })
                    .children(self.minimize.map(|act| caption("minimize", Icon::Minus, false, act)))
                    .children(self.maximize.map(|act| caption("maximize", Icon::Square, false, act)))
                    .child(caption("close", Icon::Close, true, self.close)),
            )
    }
}

/// A row of controls along the upper or lower edge of a window. What acts on the whole window stands at its end.
#[derive(IntoElement)]
pub struct WindowBar {
    bottom: bool,
    start: Vec<AnyElement>,
    end: Vec<AnyElement>,
}

impl WindowBar {
    pub fn top() -> Self {
        Self { bottom: false, start: Vec::new(), end: Vec::new() }
    }

    pub fn bottom() -> Self {
        Self { bottom: true, ..Self::top() }
    }

    pub fn end(mut self, element: impl IntoElement) -> Self {
        self.end.push(element.into_any_element());
        self
    }
}

impl ParentElement for WindowBar {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.start.extend(elements);
    }
}

impl RenderOnce for WindowBar {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (d, line) = (&look.density, look.border.default);
        div()
            .flex()
            .flex_none()
            .items_center()
            .gap(d.stack_gap)
            .px(d.panel_padding)
            .py(d.inset_wide)
            .border_color(look.color.line_subtle)
            .map(|s| if self.bottom { s.border_t(line) } else { s.border_b(line) })
            .children(self.start)
            .child(div().flex().flex_none().items_center().gap(d.row_gap).ml_auto().children(self.end))
    }
}

/// One place of a `WindowNav`. A name alone makes one, too.
pub struct WindowPlace {
    label: SharedString,
    icon: Option<Icon>,
    heading: Option<SharedString>,
    at_end: bool,
}

impl WindowPlace {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self { label: label.into(), icon: None, heading: None, at_end: false }
    }

    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Starts a group of places, under this title.
    pub fn heading(mut self, heading: impl Into<SharedString>) -> Self {
        self.heading = Some(heading.into());
        self
    }

    /// From here on the places stand at the bottom, as the settings do.
    pub fn at_end(mut self) -> Self {
        self.at_end = true;
        self
    }
}

impl<T: Into<SharedString>> From<T> for WindowPlace {
    fn from(label: T) -> Self {
        Self::new(label)
    }
}

/// The places of a window, one under the other along its side.
#[derive(IntoElement)]
pub struct WindowNav {
    items: Vec<WindowPlace>,
    start: Option<AnyElement>,
    chosen: usize,
    change: Change<usize>,
}

impl WindowNav {
    pub fn new(
        items: impl IntoIterator<Item = impl Into<WindowPlace>>,
        chosen: usize,
        change: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            items: items.into_iter().map(Into::into).collect(),
            start: None,
            chosen,
            change: std::rc::Rc::new(change),
        }
    }

    /// Stands above the places, such as the sign of the app.
    pub fn start(mut self, start: impl IntoElement) -> Self {
        self.start = Some(start.into_any_element());
        self
    }
}

impl RenderOnce for WindowNav {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let title = |text| {
            div()
                .px(d.control_padding)
                .pt(d.inset_wide)
                .pb(d.inset_tight)
                .text(&look.text.label_12)
                .text_color(c.text_tertiary)
                .child(text)
        };
        let mut rows = Vec::new();
        for (i, place) in self.items.into_iter().enumerate() {
            let (on, change, label) = (i == self.chosen, self.change.clone(), place.label);
            let words = if on { c.text_primary } else { c.text_secondary };
            if place.at_end {
                rows.push(div().flex_1().into_any_element());
            }
            rows.extend(place.heading.map(|text: SharedString| title(text).into_any_element()));
            rows.push(
                div()
                    .id(ElementId::from(("place", i)))
                    .debug_selector(|| label.to_string())
                    .flex()
                    .flex_none()
                    .items_center()
                    .gap(d.row_gap)
                    .h(d.control_height)
                    .px(d.control_padding)
                    .rounded(look.radius.control)
                    .text(&look.text.label_13)
                    .text_color(words)
                    .when(on, |s| s.bg(c.surface_active))
                    .when(!on, |s| s.hover(|s| s.bg(c.surface_hover).text_color(c.text_primary)))
                    .cursor_pointer()
                    .tab_index(0)
                    .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                    .children(place.icon.map(|icon| icon.draw(d.icon, words)))
                    .child(div().min_w_0().truncate().child(label))
                    .on_click(move |_: &ClickEvent, window, cx| change(&i, window, cx))
                    .into_any_element(),
            );
        }
        div()
            .flex()
            .flex_col()
            .flex_none()
            .gap(d.inline_gap)
            .w(look.part.column_wide)
            .p(d.inset_wide)
            .border_r(look.border.default)
            .border_color(c.line_subtle)
            .children(self.start)
            .children(rows)
    }
}

/// The side of a window a panel stands on.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PanelSide {
    Start,
    End,
    Bottom,
}

/// What can be set about the thing in the middle of a window, along one of its sides.
#[derive(IntoElement)]
pub struct WindowPanel {
    side: PanelSide,
    children: Vec<AnyElement>,
}

impl WindowPanel {
    pub fn new(side: PanelSide) -> Self {
        Self { side, children: Vec::new() }
    }
}

impl ParentElement for WindowPanel {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for WindowPanel {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (d, line, wide) = (&look.density, look.border.default, look.part.panel_min);
        div()
            .id(match self.side {
                PanelSide::Start => "panel-start",
                PanelSide::End => "panel-end",
                PanelSide::Bottom => "panel-bottom",
            })
            .flex()
            .flex_none()
            .flex_col()
            .gap(d.section_gap)
            .p(d.panel_padding)
            .border_color(look.color.line_subtle)
            .map(|s| match self.side {
                PanelSide::Start => s.w(wide).h_full().overflow_y_scroll().border_r(line),
                PanelSide::End => s.w(wide).h_full().overflow_y_scroll().border_l(line),
                PanelSide::Bottom => s.w_full().border_t(line),
            })
            .children(self.children)
    }
}

/// Where a picture or a video is worked on, on a sunken ground, with its tools under it.
#[derive(IntoElement)]
pub struct WindowStage {
    content: AnyElement,
    tools: Option<AnyElement>,
}

impl WindowStage {
    pub fn new(content: impl IntoElement) -> Self {
        Self { content: content.into_any_element(), tools: None }
    }

    /// A `Toolbar`.
    pub fn tools(mut self, tools: impl IntoElement) -> Self {
        self.tools = Some(tools.into_any_element());
        self
    }
}

impl RenderOnce for WindowStage {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let d = &look.density;
        div()
            .flex()
            .flex_1()
            .flex_col()
            .items_center()
            .min_w_0()
            .min_h_0()
            .gap(d.stack_gap)
            .p(d.card_padding)
            .bg(look.color.surface_sunken)
            .child(div().flex().flex_1().w_full().min_h_0().items_center().justify_center().child(self.content))
            .children(self.tools)
    }
}
