//! What lies on and around a sheet that is drawn on: its grid, its rulers and the list of what stands on it.

use std::rc::Rc;

use gpui_kit::{
    App, Bounds, ClickEvent, ElementId, InteractiveElement, IntoElement, ParentElement, Pixels, RenderOnce,
    SharedString, StatefulInteractiveElement, Styled, Window, canvas, div, fill, point, prelude::FluentBuilder, px,
    size,
};

use super::{Act, Button, ButtonSize, Icon, Look, Styling, Tone};

/// Lines to hold things to, over the sheet they stand on; never a part of the picture itself.
#[derive(IntoElement)]
pub struct SheetGrid(Pixels);

impl SheetGrid {
    /// `step` is from one line to the next on the screen.
    pub fn new(step: Pixels) -> Self {
        Self(step.max(px(2.0)))
    }
}

impl RenderOnce for SheetGrid {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (step, wide, color) = (self.0, look.border.default, look.color.line_input.opacity(look.opacity.disabled));
        canvas(
            |_, _, _| {},
            move |place, (), window, _| {
                let mut at = step;
                while at < place.size.width.max(place.size.height) {
                    if at < place.size.width {
                        let line = size(wide, place.size.height);
                        window.paint_quad(fill(Bounds::new(place.origin + point(at, px(0.0)), line), color));
                    }
                    if at < place.size.height {
                        let line = size(place.size.width, wide);
                        window.paint_quad(fill(Bounds::new(place.origin + point(px(0.0), at), line), color));
                    }
                    at += step;
                }
            },
        )
        .absolute()
        .top_0()
        .left_0()
        .size_full()
    }
}

/// What shows through a sheet without a ground: small squares, as every picture editor draws nothing.
#[derive(IntoElement)]
pub struct SheetClear;

impl RenderOnce for SheetClear {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (side, dark) = (look.density.inset_wide, look.color.surface_active);
        let squares = canvas(
            |_, _, _| {},
            move |place, (), window, _| {
                let (mut y, mut odd) = (px(0.0), false);
                while y < place.size.height {
                    let mut x = if odd { side } else { px(0.0) };
                    while x < place.size.width {
                        let square = size(side.min(place.size.width - x), side.min(place.size.height - y));
                        window.paint_quad(fill(Bounds::new(place.origin + point(x, y), square), dark));
                        x += side + side;
                    }
                    y += side;
                    odd = !odd;
                }
            },
        );
        div().absolute().top_0().left_0().size_full().bg(look.color.surface_raised).child(squares.size_full())
    }
}

/// From one number of a ruler to the next, in the pixels of the sheet: the first that leaves room for the number.
const STEPS: [f32; 8] = [10.0, 20.0, 50.0, 100.0, 200.0, 500.0, 1000.0, 2000.0];
const ROOM: f32 = 56.0;

/// Where the numbers of a ruler stand: each number, and its place on the ruler.
fn numbers(length: f32, start: f32, scale: f32) -> Vec<(f32, f32)> {
    let step = STEPS.into_iter().find(|step| step * scale >= ROOM).unwrap_or(5000.0);
    // adding zero turns the minus zero of a sheet that begins on the ruler into a plain one
    let mut number = (-start / scale / step).ceil() * step + 0.0;
    let mut found = Vec::new();
    while start + number * scale <= length {
        found.push((number, start + number * scale));
        number += step;
    }
    found
}

/// Numbers along one edge of a view, which count the pixels of the sheet in it.
#[derive(IntoElement)]
pub struct Ruler {
    upright: bool,
    length: Pixels,
    start: Pixels,
    scale: f32,
    reach: Option<(f32, f32)>,
}

impl Ruler {
    /// Along the upper edge. It is `length` long, the sheet begins at `start` on it, and one pixel of the sheet takes
    /// `scale` on the screen.
    pub fn level(length: Pixels, start: Pixels, scale: f32) -> Self {
        Self { upright: false, length, start, scale: scale.max(0.01), reach: None }
    }

    /// Along the left edge.
    pub fn upright(length: Pixels, start: Pixels, scale: f32) -> Self {
        Self { upright: true, ..Self::level(length, start, scale) }
    }

    /// How far what is chosen reaches, in the pixels of the sheet.
    pub fn reach(mut self, from: f32, to: f32) -> Self {
        self.reach = Some((from, to));
        self
    }
}

impl RenderOnce for Ruler {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d, line) = (&look.color, &look.density, look.border.default);
        let (upright, start, scale) = (self.upright, self.start, self.scale);
        div()
            .relative()
            .flex_none()
            .overflow_hidden()
            .bg(c.surface_ground)
            .border_color(c.line_subtle)
            .text(&look.text.label_12)
            .text_color(c.text_tertiary)
            .map(|s| {
                if upright {
                    s.h(self.length).w(d.control_sm).border_r(line)
                } else {
                    s.w(self.length).h(d.control_xs).border_b(line)
                }
            })
            .children(self.reach.map(|(from, to)| {
                let (at, long) = (start + px(from * scale), px((to - from) * scale));
                let bar = div().absolute().bg(c.surface_active);
                if upright { bar.left_0().w_full().top(at).h(long) } else { bar.top_0().h_full().left(at).w(long) }
            }))
            .children(numbers(self.length.into(), start.into(), scale).into_iter().map(|(number, at)| {
                let mark = div().absolute().border_color(c.line_input).child(format!("{number:.0}"));
                if upright {
                    mark.left_0().w_full().top(px(at)).border_t(line)
                } else {
                    mark.top_0().h_full().left(px(at)).border_l(line).pl(d.inset_tight)
                }
            }))
    }
}

/// One thing on a sheet, in the order they lie on each other: its name picks it, and it can be hidden and held fast.
#[derive(IntoElement)]
pub struct LayerRow {
    id: SharedString,
    icon: Icon,
    name: SharedString,
    selected: bool,
    shown: bool,
    locked: bool,
    select: Act,
    show: Option<(SharedString, Act)>,
    lock: Option<(SharedString, Act)>,
}

impl LayerRow {
    pub fn new(
        id: impl Into<SharedString>,
        icon: Icon,
        name: impl Into<SharedString>,
        select: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        let (id, name, select) = (id.into(), name.into(), Rc::new(select));
        Self { id, icon, name, selected: false, shown: true, locked: false, select, show: None, lock: None }
    }

    pub fn selected(mut self, selected: bool) -> Self {
        self.selected = selected;
        self
    }

    /// Whether it is seen, and the button that changes it.
    pub fn shown(
        mut self,
        shown: bool,
        label: impl Into<SharedString>,
        act: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        self.shown = shown;
        self.show = Some((label.into(), Rc::new(act)));
        self
    }

    /// Whether it is held fast: seen, but not moved or changed by accident.
    pub fn locked(
        mut self,
        locked: bool,
        label: impl Into<SharedString>,
        act: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        self.locked = locked;
        self.lock = Some((label.into(), Rc::new(act)));
        self
    }
}

impl RenderOnce for LayerRow {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let eye = self.show.map(|(label, act)| {
            Button::new(SharedString::from(format!("{}-shown", self.id)), label)
                .icon_only(Icon::Eye)
                .off(!self.shown)
                .tone(Tone::Ghost)
                .size(ButtonSize::Small)
                .on_click(move |window, cx| act(window, cx))
        });
        let hold = self.lock.map(|(label, act)| {
            Button::new(SharedString::from(format!("{}-locked", self.id)), label)
                .icon_only(if self.locked { Icon::Lock } else { Icon::LockOpen })
                .tone(Tone::Ghost)
                .size(ButtonSize::Small)
                .on_click(move |window, cx| act(window, cx))
        });
        let pick = self.select;
        div()
            .flex()
            .items_center()
            .gap(d.inline_gap)
            .pr(d.inset_tight)
            .rounded(look.radius.control)
            .map(|s| if self.selected { s.bg(c.surface_active) } else { s.hover(|s| s.bg(c.surface_hover)) })
            .child(
                div()
                    .id(ElementId::from(self.id.clone()))
                    .debug_selector(|| self.name.to_string())
                    .flex()
                    .flex_1()
                    .min_w_0()
                    .items_center()
                    .gap(d.row_gap)
                    .h(d.control_lg)
                    .px(d.inset)
                    .cursor_pointer()
                    .tab_index(0)
                    .text(&look.text.label_13)
                    .text_color(if self.shown { c.text_primary } else { c.text_tertiary })
                    .child(self.icon.draw(d.icon, c.text_secondary))
                    .child(div().min_w_0().truncate().child(self.name.clone()))
                    .on_click(move |_: &ClickEvent, window, cx| pick(window, cx)),
            )
            .children(eye)
            .children(hold)
    }
}

#[cfg(test)]
mod tests {
    use super::numbers;

    #[test]
    fn a_ruler_counts_from_where_the_sheet_begins() {
        assert_eq!(format!("{:.0}", numbers(250.0, 50.0, 1.0)[0].0), "0");
        assert_eq!(numbers(250.0, 50.0, 1.0), [(0.0, 50.0), (100.0, 150.0), (200.0, 250.0)]);
    }

    #[test]
    fn a_sheet_that_is_moved_out_is_counted_from_the_edge() {
        assert_eq!(numbers(120.0, -150.0, 2.0), [(100.0, 50.0)]);
    }
}
