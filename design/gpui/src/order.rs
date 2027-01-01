//! A list the person puts in order.

use std::rc::Rc;

use gpui_kit::{
    App, AppContext, DragMoveEvent, ElementId, InteractiveElement, IntoElement, KeyDownEvent, MouseButton,
    ParentElement, RenderOnce, SharedString, StatefulInteractiveElement, Styled, Window, div, prelude::FluentBuilder,
};

use super::trim::Unseen;
use super::{Button, ButtonSize, Change, Icon, Look, Styling, Tone, found_by};

/// Things in an order of the person's own: drag one by its row, or move the chosen one with Alt and an arrow key. The
/// cross takes one out, and shows on the row pointed at.
#[derive(IntoElement)]
pub struct OrderList {
    id: SharedString,
    items: Vec<(Icon, SharedString)>,
    chosen: Option<usize>,
    numbered: bool,
    choose: Change<usize>,
    order: Change<(usize, usize)>,
    remove: Option<(SharedString, Change<usize>)>,
}

/// The row being dragged, and of which list.
#[derive(Clone)]
struct Row(SharedString);

impl OrderList {
    /// `choose` is told which row is pressed, `order` that the row at the first place goes to the second.
    pub fn new(
        id: impl Into<SharedString>,
        items: impl IntoIterator<Item = (Icon, impl Into<SharedString>)>,
        chosen: Option<usize>,
        choose: impl Fn(&usize, &mut Window, &mut App) + 'static,
        order: impl Fn(&(usize, usize), &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            items: items.into_iter().map(|(icon, label)| (icon, label.into())).collect(),
            chosen,
            numbered: false,
            choose: Rc::new(choose),
            order: Rc::new(order),
            remove: None,
        }
    }

    /// Each shows its place, for when a number key stands for it.
    pub fn numbered(mut self) -> Self {
        self.numbered = true;
        self
    }

    /// Takes one out; `label` is what the cross is called. Without it the list keeps all it has.
    pub fn on_remove(
        mut self,
        label: impl Into<SharedString>,
        remove: impl Fn(&usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.remove = Some((label.into(), Rc::new(remove)));
        self
    }
}

/// The row at `share` of a list of `count` rows.
#[allow(
    clippy::cast_possible_truncation,
    clippy::cast_sign_loss,
    clippy::cast_precision_loss,
    reason = "clamped to the list"
)]
fn row_at(share: f32, count: usize) -> usize {
    ((share.max(0.0) * count as f32) as usize).min(count.saturating_sub(1))
}

impl RenderOnce for OrderList {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let held =
            window.use_keyed_state(ElementId::from(SharedString::from(format!("{}-held", self.id))), cx, |_, _| {
                None::<usize>
            });
        let (count, list, order, taken) = (self.items.len(), self.id.clone(), self.order.clone(), held.clone());
        let rows = self.items.into_iter().enumerate().map(|(index, (icon, label))| {
            let (choose, order, held, name) = (self.choose.clone(), self.order.clone(), held.clone(), label.clone());
            let (chosen, group) = (self.chosen == Some(index), SharedString::from(format!("{}-{index}", self.id)));
            let cross = self.remove.clone().map(|(called, remove)| {
                Button::new(SharedString::from(format!("{group}-out")), format!("{called} {label}"))
                    .icon_only(Icon::Close)
                    .tone(Tone::Ghost)
                    .size(ButtonSize::Small)
                    .on_click(move |window, cx| remove(&index, window, cx))
            });
            div()
                .id(ElementId::from(group.clone()))
                .group(group.clone())
                .debug_selector(move || found_by(&name, false))
                .h(d.control_height)
                .w_full()
                .flex()
                .items_center()
                .gap(d.row_gap)
                .px(d.inset)
                .rounded(look.radius.control)
                .text(&look.text.label_13)
                .text_color(c.text_primary)
                .cursor_grab()
                .tab_index(0)
                .map(|s| {
                    if chosen {
                        s.bg(c.surface_active)
                    } else {
                        s.hover(|s| s.bg(c.surface_active.opacity(look.opacity.wash)))
                    }
                })
                .focus_visible(|s| s.border(look.border.focus).border_color(c.line_focus))
                .on_mouse_down(MouseButton::Left, move |_, window, cx| {
                    held.update(cx, |held, _| *held = Some(index));
                    choose(&index, window, cx);
                })
                .on_drag(Row(self.id.clone()), |_, _, _, cx| cx.new(|_| Unseen))
                .on_key_down(move |event: &KeyDownEvent, window, cx| {
                    let to = match event.keystroke.key.as_str() {
                        "up" => index.checked_sub(1),
                        "down" => Some(index + 1).filter(|to| *to < count),
                        _ => None,
                    };
                    if let Some(to) = to.filter(|_| event.keystroke.modifiers.alt) {
                        order(&(index, to), window, cx);
                    }
                })
                .child(Icon::Grip.draw(d.icon, c.text_tertiary))
                .child(icon.draw(d.icon, c.text_primary))
                .child(div().flex_1().min_w_0().truncate().child(label))
                .children(self.numbered.then(|| {
                    div().text(&look.text.label_12).text_color(c.text_tertiary).child((index + 1).to_string())
                }))
                .children(cross.map(|cross| {
                    // pressed here, the row is not taken hold of: a hand that slips a little still takes it out
                    div()
                        .invisible()
                        .group_hover(group, Styled::visible)
                        .on_mouse_down(MouseButton::Left, |_, _, cx| cx.stop_propagation())
                        .child(cross)
                }))
        });
        div()
            .id(ElementId::from(self.id.clone()))
            .flex()
            .flex_col()
            .w_full()
            .on_drag_move(move |event: &DragMoveEvent<Row>, window, cx| {
                if event.drag(cx).0 != list {
                    return;
                }
                let share = (event.event.position.y - event.bounds.origin.y) / event.bounds.size.height;
                let (to, Some(from)) = (row_at(share, count), *taken.read(cx)) else { return };
                if to != from {
                    taken.update(cx, |held, _| *held = Some(to));
                    order(&(from, to), window, cx);
                }
            })
            .children(rows)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_place_beside_the_list_is_its_first_or_last_row() {
        assert_eq!(row_at(-3.0, 4), 0);
        assert_eq!(row_at(0.3, 4), 1);
        assert_eq!(row_at(9.0, 4), 3);
    }
}
