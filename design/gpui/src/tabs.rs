//! The open files of a window, one tab each.

use std::rc::Rc;

use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, Entity, FocusHandle, Hsla, InteractiveElement, IntoElement, KeyDownEvent,
    MouseButton, MouseDownEvent, ParentElement, Pixels, Point, RenderOnce, ScrollHandle, SharedString,
    StatefulInteractiveElement, Styled, Window, canvas, div, prelude::FluentBuilder, px,
};

use super::hint::hint;
use super::{Button, ButtonSize, Change, Icon, Look, Styling, Tone};

/// How the note on a tab is to be read.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum FileTabTone {
    #[default]
    Neutral,
    Success,
    Danger,
}

/// One open file: its name, and the icon of its kind.
pub struct FileTab {
    name: SharedString,
    icon: Icon,
    changed: bool,
    note: Option<(SharedString, FileTabTone)>,
}

impl FileTab {
    pub fn new(name: impl Into<SharedString>, icon: Icon) -> Self {
        Self { name: name.into(), icon, changed: false, note: None }
    }

    /// It is not as it was opened: a dot stands after its name.
    pub fn changed(mut self, changed: bool) -> Self {
        self.changed = changed;
        self
    }

    /// What goes on with it, in a word or two, such as how far it is made.
    pub fn note(mut self, words: impl Into<SharedString>, tone: FileTabTone) -> Self {
        self.note = Some((words.into(), tone));
        self
    }
}

/// Which tab was pressed for its menu, and where in the window.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct FileTabMenu {
    pub index: usize,
    pub at: Point<Pixels>,
}

/// What the row keeps between two pictures.
struct Strip {
    scroll: ScrollHandle,
    /// The tab that was brought into sight last.
    brought: Option<usize>,
    crowded: bool,
    /// How wide the row was when it was looked at last.
    width: Pixels,
    /// Goes with the chosen tab, so that the keys go on from there.
    focus: FocusHandle,
}

/// The open files as a row of tabs over their view. The chosen one lies on the ground of the view and is brought into
/// sight when it changes; when they do not fit, the row alone scrolls. The arrow keys, Home and End go from tab to tab,
/// and the middle button closes one.
#[derive(IntoElement)]
pub struct FileTabs {
    id: SharedString,
    tabs: Vec<FileTab>,
    chosen: usize,
    choose: Change<usize>,
    close: Option<Change<usize>>,
    menu: Option<Change<FileTabMenu>>,
    crowd: Option<AnyElement>,
    end: Option<AnyElement>,
}

impl FileTabs {
    pub fn new(
        id: impl Into<SharedString>,
        tabs: impl IntoIterator<Item = FileTab>,
        chosen: usize,
        choose: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            tabs: tabs.into_iter().collect(),
            chosen,
            choose: Rc::new(choose),
            close: None,
            menu: None,
            crowd: None,
            end: None,
        }
    }

    pub fn on_close(mut self, close: impl Fn(&usize, &mut Window, &mut App) + 'static) -> Self {
        self.close = Some(Rc::new(close));
        self
    }

    /// The right button was pressed on a tab.
    pub fn on_menu(mut self, menu: impl Fn(&FileTabMenu, &mut Window, &mut App) + 'static) -> Self {
        self.menu = Some(Rc::new(menu));
        self
    }

    /// Stands before the end while the tabs do not fit, such as a button that lists them all.
    pub fn crowd(mut self, crowd: impl IntoElement) -> Self {
        self.crowd = Some(crowd.into_any_element());
        self
    }

    /// Stays at the end of the row while the tabs scroll.
    pub fn end(mut self, end: impl IntoElement) -> Self {
        self.end = Some(end.into_any_element());
        self
    }
}

/// Where a key goes from tab `from` of `count`.
fn went(key: &str, from: usize, count: usize) -> Option<usize> {
    match key {
        "right" => Some((from + 1) % count),
        "left" => Some((from + count - 1) % count),
        "home" => Some(0),
        "end" => Some(count - 1),
        _ => None,
    }
}

/// Looks once the row is laid out whether its tabs fit and how wide it is, and has it drawn again with the chosen tab in
/// sight when that has changed. It stands after them.
fn watch(strip: Entity<Strip>) -> impl IntoElement {
    let look = move |cx: &mut App| {
        strip.update(cx, |strip, cx| {
            let crowded = strip.scroll.max_offset().x > px(0.5);
            let width = strip.scroll.bounds().size.width;
            let resized = crowded && strip.width != width;
            strip.width = width;
            if strip.crowded != crowded || resized {
                strip.crowded = crowded;
                // The row is as wide as it will be only now.
                strip.brought = None;
                cx.notify();
            }
        });
    };
    canvas(move |_, _, cx| cx.defer(look), |_, (), _, _| {}).absolute().size_full()
}

/// What every tab of a row needs to know.
struct Row<'a> {
    id: &'a SharedString,
    look: &'a Look,
    chosen: usize,
    count: usize,
    choose: &'a Change<usize>,
    close: Option<&'a Change<usize>>,
    menu: Option<&'a Change<FileTabMenu>>,
    focus: &'a FocusHandle,
}

impl Row<'_> {
    fn note(&self, tone: FileTabTone) -> Hsla {
        let c = &self.look.color;
        match tone {
            FileTabTone::Neutral => c.text_secondary,
            FileTabTone::Success => c.status_success_fg,
            FileTabTone::Danger => c.status_danger_fg,
        }
    }

    fn closer(&self, index: usize, name: &SharedString, group: SharedString) -> Option<impl IntoElement + use<>> {
        let close = self.close?.clone();
        let button = Button::new(
            ElementId::from(SharedString::from(format!("{}-{index}-close", self.id))),
            format!("Close {name}"),
        )
        .icon_only(Icon::X)
        .tone(Tone::Ghost)
        .size(ButtonSize::Small)
        .on_click(move |window, cx| close(&index, window, cx));
        let hidden = index != self.chosen;
        let id = SharedString::from(format!("{}-{index}-closer", self.id));
        Some(
            div()
                .id(ElementId::from(id))
                .flex_none()
                .on_click(|_, _, cx| cx.stop_propagation())
                .when(hidden, |s| s.invisible().group_hover(group, Styled::visible))
                .child(button),
        )
    }

    fn tab(&self, index: usize, tab: FileTab) -> impl IntoElement + use<> {
        let (c, d, on) = (&self.look.color, &self.look.density, index == self.chosen);
        let group = SharedString::from(format!("{}-{index}-tab", self.id));
        let closer = self.closer(index, &tab.name, group.clone());
        let (clicked, typed, middle, menu, count) =
            (self.choose.clone(), self.choose.clone(), self.close.cloned(), self.menu.cloned(), self.count);
        let focus = self.focus.clone();
        div()
            .id(ElementId::from(SharedString::from(format!("{}-{index}", self.id))))
            .debug_selector(|| format!("tab {}", tab.name))
            .group(group)
            .flex()
            .flex_none()
            .items_center()
            .gap(d.inline_gap)
            .h_full()
            .max_w(self.look.part.column_wide)
            .pl(d.inset_wide)
            .pr(d.inset_tight)
            .border_r(self.look.border.default)
            .border_color(c.line_subtle)
            .map(|s| {
                let line = self.look.border.default;
                if on { s.pb(line).bg(c.surface_ground) } else { s.border_b(line) }
            })
            .text(&self.look.text.label_13)
            .text_color(if on { c.text_primary } else { c.text_secondary })
            .when(!on, |s| s.hover(|s| s.bg(c.surface_hover).text_color(c.text_primary)))
            .cursor_pointer()
            .when(on, |s| {
                s.track_focus(self.focus).focus_visible(|s| s.border_color(c.line_focus).bg(c.surface_active))
            })
            .tooltip(hint(tab.name.clone(), Vec::new()))
            .child(tab.icon.draw(d.icon_sm, c.text_tertiary))
            .child(div().min_w_0().truncate().child(tab.name))
            .when(tab.changed, |s| {
                s.child(div().flex_none().size(d.indicator).rounded(self.look.radius.pill).bg(c.accent_default))
            })
            .children(
                tab.note.map(|(words, tone)| {
                    div().flex_none().whitespace_nowrap().text_color(self.note(tone)).child(words)
                }),
            )
            .children(closer)
            .on_click(move |_: &ClickEvent, window, cx| {
                window.focus(&focus, cx);
                clicked(&index, window, cx);
            })
            .on_key_down(move |event: &KeyDownEvent, window, cx| {
                if let Some(to) = went(&event.keystroke.key, index, count) {
                    typed(&to, window, cx);
                }
            })
            .when_some(middle, |s, close| {
                s.on_mouse_down(MouseButton::Middle, move |_, window, cx| close(&index, window, cx))
            })
            .when_some(menu, |s, menu| {
                s.on_mouse_down(MouseButton::Right, move |event: &MouseDownEvent, window, cx| {
                    menu(&FileTabMenu { index, at: event.position }, window, cx);
                })
            })
    }
}

impl RenderOnce for FileTabs {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let strip = window.use_keyed_state(ElementId::from(self.id.clone()), cx, |_, cx| Strip {
            scroll: ScrollHandle::new(),
            brought: None,
            crowded: false,
            width: px(0.0),
            focus: cx.focus_handle().tab_index(0).tab_stop(true),
        });
        let (scroll, crowded, focus) = strip.update(cx, |strip, _| {
            if strip.brought != Some(self.chosen) {
                strip.brought = Some(self.chosen);
                strip.scroll.scroll_to_item(self.chosen);
            }
            (strip.scroll.clone(), strip.crowded, strip.focus.clone())
        });
        let row = Row {
            id: &self.id,
            look: &look,
            chosen: self.chosen,
            count: self.tabs.len(),
            choose: &self.choose,
            close: self.close.as_ref(),
            menu: self.menu.as_ref(),
            focus: &focus,
        };
        let tabs: Vec<_> = self.tabs.into_iter().enumerate().map(|(index, tab)| row.tab(index, tab)).collect();
        let aside = self.crowd.filter(|_| crowded).into_iter().chain(self.end);
        let line = || div().h_full().border_b(look.border.default).border_color(c.line_subtle);
        div()
            .relative()
            .flex()
            .flex_none()
            .w_full()
            .h(d.control_lg)
            .bg(c.surface_sunken)
            .child(
                div()
                    .id(ElementId::from(SharedString::from(format!("{}-row", self.id))))
                    .flex()
                    .min_w_0()
                    .h_full()
                    .overflow_x_scroll()
                    .track_scroll(&scroll)
                    .children(tabs),
            )
            .child(watch(strip))
            .child(line().flex_1())
            .child(line().flex().flex_none().items_center().gap(d.inline_gap).px(d.inset).children(aside))
    }
}
