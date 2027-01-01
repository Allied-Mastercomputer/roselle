//! What can be done here, and a question that has to be answered before anything goes on.

use std::rc::Rc;

use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, InteractiveElement, IntoElement, ParentElement, RenderOnce, SharedString,
    StatefulInteractiveElement, Styled, Window, div, prelude::FluentBuilder,
};

use super::{Act, Icon, Kbd, Look, NoteTone, Styling, found_by, shadows};

/// One `MenuItem` under the other: the menu of a right click, or of a tool that holds more. The app opens it at the
/// pointer or beside the tool, and shuts it.
#[derive(IntoElement, Default)]
pub struct Menu(Vec<AnyElement>);

impl Menu {
    pub fn new() -> Self {
        Self::default()
    }
}

impl ParentElement for Menu {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.0.extend(elements);
    }
}

impl RenderOnce for Menu {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        div()
            .occlude()
            .flex()
            .flex_col()
            .w(look.part.popover_width)
            .p(look.density.inset)
            .rounded(look.radius.overlay)
            .bg(look.color.surface_overlay)
            .shadow(shadows(look.elevation.menu))
            .children(self.0)
    }
}

/// The name of the items under it.
#[derive(IntoElement)]
pub struct MenuTitle(pub SharedString);

impl RenderOnce for MenuTitle {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        div()
            .px(look.density.inset)
            .py(look.density.inset_tight)
            .text(&look.text.label_12)
            .text_color(look.color.text_secondary)
            .child(self.0)
    }
}

/// The line between two groups of a menu.
#[derive(IntoElement)]
pub struct MenuSeparator;

impl RenderOnce for MenuSeparator {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let d = &look.density;
        div().mx(d.inset).my(d.inset_tight).h(look.border.default).bg(look.color.line_subtle)
    }
}

/// How an item stands.
#[derive(Clone, Copy, PartialEq, Eq)]
enum ItemState {
    Plain,
    Checked,
    Danger,
    Disabled,
}

/// One line of a `Menu`.
#[derive(IntoElement)]
pub struct MenuItem {
    id: ElementId,
    icon: Option<Icon>,
    off: bool,
    label: SharedString,
    detail: Option<SharedString>,
    keys: Vec<SharedString>,
    state: ItemState,
    act: Act,
}

impl MenuItem {
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        act: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            icon: None,
            off: false,
            label: label.into(),
            detail: None,
            keys: Vec::new(),
            state: ItemState::Plain,
            act: Rc::new(act),
        }
    }

    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Its icon struck through: it turns something off, or hides it.
    pub fn off(mut self, off: bool) -> Self {
        self.off = off;
        self
    }

    /// What it is set to, or why it cannot be used now.
    pub fn detail(mut self, detail: impl Into<SharedString>) -> Self {
        self.detail = Some(detail.into());
        self
    }

    /// The keys that do the same, by the names they have on the person's system.
    pub fn keys(mut self, keys: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.keys = keys.into_iter().map(Into::into).collect();
        self
    }

    /// The one that is chosen among its neighbours.
    pub fn checked(mut self, checked: bool) -> Self {
        self.state = if checked { ItemState::Checked } else { ItemState::Plain };
        self
    }

    /// It takes something away.
    pub fn danger(mut self) -> Self {
        self.state = ItemState::Danger;
        self
    }

    pub fn disabled(mut self) -> Self {
        self.state = ItemState::Disabled;
        self
    }
}

impl RenderOnce for MenuItem {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, act) = (&look.color, &look.density, self.act);
        let disabled = self.state == ItemState::Disabled;
        let color = if self.state == ItemState::Danger { c.status_danger_fg } else { c.text_primary };
        div()
            .id(self.id)
            .debug_selector(|| found_by(&self.label, disabled))
            .flex()
            .items_center()
            .gap(d.row_gap)
            .min_h(d.control_height)
            .px(d.inset)
            .rounded(look.radius.control)
            .text(&look.text.label_13)
            .text_color(color)
            .children(self.icon.map(|icon| {
                let draw = if self.off { Icon::draw_off } else { Icon::draw };
                draw(icon, d.icon, color)
            }))
            .child(div().flex_1().min_w_0().truncate().child(self.label))
            .children(
                self.detail.map(|detail| {
                    div().flex_none().text(&look.text.label_12).text_color(c.text_secondary).child(detail)
                }),
            )
            .when(!self.keys.is_empty(), |s| {
                s.child(div().flex().flex_none().gap(d.inset_tight).children(self.keys.into_iter().map(Kbd)))
            })
            .when(self.state == ItemState::Checked, |s| s.child(Icon::Check.draw(d.icon, color)))
            .map(|s| {
                if disabled {
                    return s.opacity(look.opacity.disabled);
                }
                s.cursor_pointer()
                    .tab_index(0)
                    .hover(|s| s.bg(c.surface_active))
                    .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                    .on_click(move |_: &ClickEvent, window, cx| act(window, cx))
            })
    }
}

/// A question that has to be answered before anything goes on: what would happen, and the answers, the safe one first
/// and the act last.
#[derive(IntoElement)]
pub struct Question {
    icon: Icon,
    off: bool,
    tone: Option<NoteTone>,
    title: SharedString,
    detail: SharedString,
    body: Vec<AnyElement>,
    answers: Vec<AnyElement>,
}

impl Question {
    pub fn new(icon: Icon, title: impl Into<SharedString>, detail: impl Into<SharedString>) -> Self {
        let (title, detail) = (title.into(), detail.into());
        Self { icon, off: false, tone: None, title, detail, body: Vec::new(), answers: Vec::new() }
    }

    /// Its icon struck through: it is about something hidden or turned off.
    pub fn off(mut self, off: bool) -> Self {
        self.off = off;
        self
    }

    pub fn tone(mut self, tone: NoteTone) -> Self {
        self.tone = Some(tone);
        self
    }

    pub fn answer(mut self, answer: impl IntoElement) -> Self {
        self.answers.push(answer.into_any_element());
        self
    }
}

impl ParentElement for Question {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.body.extend(elements);
    }
}

impl RenderOnce for Question {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let (ground, mark) = self.tone.map_or((c.surface_active, c.text_primary), |tone| {
            let (ground, _, mark) = tone.colors(&look);
            (ground, mark)
        });
        div()
            .occlude()
            .flex()
            .flex_col()
            .w(look.part.toast_width)
            .gap(d.section_gap)
            .p(d.card_padding)
            .rounded(look.radius.overlay)
            .bg(c.surface_overlay)
            .shadow(shadows(look.elevation.modal))
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_center()
                    .size(d.control_lg)
                    .rounded(look.radius.pill)
                    .bg(ground)
                    .child({
                        let draw = if self.off { Icon::draw_off } else { Icon::draw };
                        draw(self.icon, d.icon_lg, mark)
                    }),
            )
            .child(
                div()
                    .flex()
                    .flex_col()
                    .gap(d.inline_gap)
                    .child(div().text(&look.text.heading_16).text_color(c.text_primary).child(self.title))
                    .child(div().text(&look.text.copy_13).text_color(c.text_secondary).child(self.detail)),
            )
            .children(self.body)
            .child(div().flex().flex_wrap().justify_end().gap(d.row_gap).children(self.answers))
    }
}
