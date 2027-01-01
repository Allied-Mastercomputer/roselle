//! The open files of a window, one tab each.

use std::rc::Rc;
use std::time::Duration;

use gpui_kit::{
    AnyElement, App, AppContext, ClickEvent, Div, DragMoveEvent, ElementId, Entity, FocusHandle, Hsla,
    InteractiveElement, IntoElement, KeyDownEvent, MouseButton, MouseDownEvent, ParentElement, Pixels, Point,
    RenderOnce, ScrollHandle, SharedString, Stateful, StatefulInteractiveElement, Styled, Window, canvas, div,
    prelude::FluentBuilder, px,
};

use super::hint::hint;
use super::trim::Unseen;
use super::{Button, ButtonSize, Change, Icon, Look, Styling, Tone, found_by};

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

/// The parts of a page as a row of words, one shown at a time: a line goes under all of them, and a stronger one under the
/// chosen. The arrow keys, Home and End go from one to the next. A row that does not fit scrolls.
#[derive(IntoElement)]
pub struct Tabs {
    id: SharedString,
    names: Vec<SharedString>,
    chosen: usize,
    choose: Change<usize>,
}

impl Tabs {
    pub fn new(
        id: impl Into<SharedString>,
        names: impl IntoIterator<Item = impl Into<SharedString>>,
        chosen: usize,
        choose: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self { id: id.into(), names: names.into_iter().map(Into::into).collect(), chosen, choose: Rc::new(choose) }
    }
}

impl RenderOnce for Tabs {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, line) = (&look.color, &look.density, &look.border);
        let focus = window.use_keyed_state(ElementId::from(self.id.clone()), cx, |_, cx| {
            cx.focus_handle().tab_index(0).tab_stop(true)
        });
        let (focus, count) = (focus.read(cx).clone(), self.names.len());
        let tabs = self.names.into_iter().enumerate().map(|(index, name)| {
            let (on, clicked, typed, taken) =
                (index == self.chosen, self.choose.clone(), self.choose.clone(), focus.clone());
            div()
                .id(ElementId::from(SharedString::from(format!("{}-{index}", self.id))))
                .debug_selector(|| found_by(&name, false))
                .flex()
                .flex_none()
                .items_center()
                .h_full()
                .border_b(line.focus)
                .border_color(if on { c.text_primary } else { gpui_kit::transparent_black() })
                .text(&look.text.copy_14)
                .text_color(if on { c.text_primary } else { c.text_secondary })
                .whitespace_nowrap()
                .cursor_pointer()
                .hover(|s| s.text_color(c.text_primary))
                .when(on, |s| s.track_focus(&focus).focus_visible(|s| s.border_color(c.line_focus)))
                .child(name)
                .on_click(move |_: &ClickEvent, window, cx| {
                    window.focus(&taken, cx);
                    clicked(&index, window, cx);
                })
                .on_key_down(move |event: &KeyDownEvent, window, cx| {
                    if let Some(to) = went(&event.keystroke.key, index, count) {
                        typed(&to, window, cx);
                    }
                })
        });
        let under = div().absolute().left_0().right_0().bottom_0().h(line.default).bg(c.line_subtle);
        div().relative().w_full().h(d.control_lg).child(under).child(
            div()
                .id(ElementId::from(SharedString::from(format!("{}-row", self.id))))
                .flex()
                .size_full()
                .gap(d.card_padding)
                .overflow_x_scroll()
                .children(tabs),
        )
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
    held: Option<Held>,
}

/// The tab being dragged.
#[derive(Clone, Copy)]
struct Held {
    index: usize,
    /// Where the pointer is, along the window.
    at: Pixels,
    /// The row scrolls by itself, since the pointer is at one of its ends.
    pulled: bool,
}

/// A tab is dragged, and of which row.
#[derive(Clone)]
struct Dragged(SharedString);

/// How often a row that scrolls by itself goes on.
const PULL: Duration = Duration::from_millis(16);
/// How many of those it takes to go by the width of the widest tab.
const PULLS: f32 = 30.0;

/// The open files as a row of tabs over their view. The chosen one lies on the ground of the view and is brought into
/// sight when it changes; when they do not fit, the row alone scrolls. The arrow keys, Home and End go from tab to tab,
/// and the middle button closes one. With `on_order`
/// a tab is dragged to another place, or the chosen one moved with Alt and an arrow key.
#[derive(IntoElement)]
pub struct FileTabs {
    id: SharedString,
    tabs: Vec<FileTab>,
    chosen: usize,
    choose: Change<usize>,
    close: Option<Change<usize>>,
    menu: Option<Change<FileTabMenu>>,
    order: Option<Change<(usize, usize)>>,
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
            order: None,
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

    /// The person puts the tabs in order: the tab at the first place goes to the second. It is told while the tab is
    /// dragged, each time it passes another. The tab is the chosen one by then, and stays so at its new place.
    pub fn on_order(mut self, order: impl Fn(&(usize, usize), &mut Window, &mut App) + 'static) -> Self {
        self.order = Some(Rc::new(order));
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

/// Where the tab at `from` goes when the pointer is at `at`: past every tab whose middle the pointer has passed. The
/// middles are those of all tabs in their order.
fn placed(at: Pixels, from: usize, middles: &[Pixels]) -> usize {
    let after = middles.iter().skip(from + 1).take_while(|middle| at > **middle).count();
    let before = middles.iter().take(from).rev().take_while(|middle| at < **middle).count();
    from + after - before
}

/// Puts the held tab where the pointer is.
fn carry(strip: &Entity<Strip>, order: &Change<(usize, usize)>, window: &mut Window, cx: &mut App) {
    let went = strip.update(cx, |strip, _| {
        let held = strip.held.as_mut()?;
        let row = strip.scroll.bounds();
        let at = held.at.clamp(row.left(), row.right()) - strip.scroll.offset().x;
        let middles: Vec<_> =
            (0..).map_while(|index| strip.scroll.bounds_for_item(index)).map(|tab| tab.center().x).collect();
        let (from, to) = (held.index, placed(at, held.index, &middles));
        held.index = to;
        // The row stays where it is under the pointer.
        strip.brought = Some(to);
        (from != to).then_some((from, to))
    });
    if let Some(went) = went {
        order(&went, window, cx);
    }
}

/// How far the row goes at once while the pointer is at one of its ends, if there is more to see there.
fn pull(strip: &Strip, end: Pixels, step: Pixels) -> Option<Pixels> {
    let (at, row, gone) = (strip.held?.at, strip.scroll.bounds(), -strip.scroll.offset().x);
    let (left, more) = (gone, strip.scroll.max_offset().x - gone);
    if at < row.left() + end && left > px(0.0) {
        Some(-step.min(left))
    } else if at > row.right() - end && more > px(0.0) {
        Some(step.min(more))
    } else {
        None
    }
}

/// Scrolls the row for as long as a tab is held at one of its ends.
fn pull_on(
    strip: Entity<Strip>,
    order: Change<(usize, usize)>,
    (end, step): (Pixels, Pixels),
    window: &mut Window,
    cx: &mut App,
) {
    let starts = strip.update(cx, |strip, _| {
        let starts = pull(strip, end, step).is_some();
        strip.held.as_mut().filter(|held| starts && !held.pulled).map(|held| held.pulled = true).is_some()
    });
    if !starts {
        return;
    }
    let once = move |window: &mut Window, cx: &mut App| {
        let dragging = cx.has_active_drag();
        let goes = strip.update(cx, |strip, cx| {
            let by = pull(strip, end, step).filter(|_| dragging);
            if let Some(by) = by {
                let offset = strip.scroll.offset();
                strip.scroll.set_offset(Point { x: offset.x - by, ..offset });
                cx.notify();
            } else if let Some(held) = &mut strip.held {
                held.pulled = false;
            }
            by.is_some()
        });
        if goes {
            carry(&strip, &order, window, cx);
        }
        goes
    };
    window
        .spawn(cx, async move |cx| {
            loop {
                cx.background_executor().timer(PULL).await;
                if !cx.update(&once).unwrap_or(false) {
                    break;
                }
            }
        })
        .detach();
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
    order: Option<&'a Change<(usize, usize)>>,
    strip: &'a Entity<Strip>,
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
                .on_mouse_down(MouseButton::Left, |_, _, cx| cx.stop_propagation())
                .when(hidden, |s| s.invisible().group_hover(group, Styled::visible))
                .child(button),
        )
    }

    /// Lets the tab be dragged, and moved with the keys.
    fn movable(&self, index: usize, tab: Stateful<Div>) -> Stateful<Div> {
        let Some(order) = self.order.cloned() else { return tab };
        let (strip, focus, choose, count) = (self.strip.clone(), self.focus.clone(), self.choose.clone(), self.count);
        let chosen = index == self.chosen;
        tab.on_drag(Dragged(self.id.clone()), move |_, _, window, cx| {
            let at = window.mouse_position().x;
            strip.update(cx, |strip, _| strip.held = Some(Held { index, at, pulled: false }));
            window.focus(&focus, cx);
            if !chosen {
                choose(&index, window, cx);
            }
            cx.new(|_| Unseen)
        })
        .on_key_down(move |event: &KeyDownEvent, window, cx| {
            let to = match event.keystroke.key.as_str() {
                "left" => index.checked_sub(1),
                "right" => Some(index + 1).filter(|to| *to < count),
                _ => None,
            };
            if let Some(to) = to.filter(|_| event.keystroke.modifiers.alt) {
                order(&(index, to), window, cx);
            }
        })
    }

    fn tab(&self, index: usize, tab: FileTab) -> impl IntoElement + use<> {
        let (c, d, on) = (&self.look.color, &self.look.density, index == self.chosen);
        let group = SharedString::from(format!("{}-{index}-tab", self.id));
        let closer = self.closer(index, &tab.name, group.clone());
        let (clicked, typed, middle, menu, count) =
            (self.choose.clone(), self.choose.clone(), self.close.cloned(), self.menu.cloned(), self.count);
        let (focus, movable) = (self.focus.clone(), self.order.is_some());
        let tab =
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
                .children(tab.note.map(|(words, tone)| {
                    div().flex_none().whitespace_nowrap().text_color(self.note(tone)).child(words)
                }))
                .children(closer)
                .on_click(move |_: &ClickEvent, window, cx| {
                    window.focus(&focus, cx);
                    clicked(&index, window, cx);
                })
                .on_key_down(move |event: &KeyDownEvent, window, cx| {
                    if movable && event.keystroke.modifiers.alt {
                        return;
                    }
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
                });
        self.movable(index, tab)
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
            held: None,
        });
        let dragging = cx.has_active_drag();
        let (scroll, crowded, focus) = strip.update(cx, |strip, _| {
            if !dragging && strip.held.take().is_some() {
                strip.brought = None;
            }
            if strip.held.is_none() && strip.brought != Some(self.chosen) {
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
            order: self.order.as_ref(),
            strip: &strip,
            focus: &focus,
        };
        let tabs: Vec<_> = self.tabs.into_iter().enumerate().map(|(index, tab)| row.tab(index, tab)).collect();
        let (list, held, order) = (self.id.clone(), strip.clone(), self.order);
        let reach = (d.control_height, look.part.column_wide / PULLS);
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
                    .when_some(order, |s, order| {
                        s.on_drag_move(move |event: &DragMoveEvent<Dragged>, window, cx| {
                            if event.drag(cx).0 != list {
                                return;
                            }
                            let at = event.event.position.x;
                            held.update(cx, |strip, _| {
                                if let Some(held) = &mut strip.held {
                                    held.at = at;
                                }
                            });
                            carry(&held, &order, window, cx);
                            pull_on(held.clone(), order.clone(), reach, window, cx);
                        })
                    })
                    .children(tabs),
            )
            .child(watch(strip))
            .child(line().flex_1())
            .child(line().flex().flex_none().items_center().gap(d.inline_gap).px(d.inset).children(aside))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_tab_goes_past_those_whose_middle_the_pointer_has_passed() {
        let middles = [px(50.0), px(150.0), px(300.0)];
        for (at, from, to) in
            [(60.0, 0, 0), (149.0, 0, 0), (151.0, 0, 1), (900.0, 0, 2), (151.0, 2, 2), (149.0, 2, 1), (0.0, 2, 0)]
        {
            assert_eq!(placed(px(at), from, &middles), to, "{at} from {from}");
        }
    }
}
