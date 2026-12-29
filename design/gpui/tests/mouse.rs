//! Uses components with the mouse, without a screen.
#![cfg(target_os = "linux")]

use std::cell::Cell;
use std::rc::Rc;
use std::sync::Arc;
use std::time::Duration;

use allied_gpui::{
    Assets, Button, Icon, Look, MarkHandles, MediaTile, Select, SliderRow, TitleBar, Toast, ToolButton, Toolbar,
    WindowFrame,
};
use am_tokens::Shade;
use am_tokens::window::{COMFORTABLE, THEMES, WindowTheme, theme};
use gpui_kit::base::Root;
use gpui_kit::component::WindowExt;
use gpui_kit::{
    AnyWindowHandle, AppContext, Bounds, Context, Empty, HeadlessAppContext, IntoElement, Modifiers, MouseButton,
    MouseDownEvent, MouseMoveEvent, MouseUpEvent, ParentElement, Pixels, PlatformInput, Point, Render, Styled, Window,
    div, point, px, size,
};

struct One;

impl Render for One {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().bg(Look::of(cx).color.surface_ground).child(Select::new(
            "one",
            ["First", "Second", "Third"],
            0,
            |_, _, _| {},
        ))
    }
}

struct Screen {
    cx: HeadlessAppContext,
    window: AnyWindowHandle,
}

impl Screen {
    fn new<V: Render>(theme: &WindowTheme, shade: Shade, view: V) -> Self {
        let mut cx = HeadlessAppContext::with_platform(
            gpui_kit::platform::current_platform(true).text_system(),
            Arc::new(Assets),
            gpui_kit::platform::current_headless_renderer,
        );
        cx.update(allied_gpui::init).expect("the typefaces load");
        cx.update(|cx| Look::set(Look::new(theme, shade, &COMFORTABLE), cx));
        let window = cx
            .open_window(size(px(400.0), px(300.0)), |window, cx| {
                let view = cx.new(|_| view);
                cx.new(|cx| Root::new(view, window, cx))
            })
            .expect("a window")
            .into();
        cx.run_until_parked();
        Self { cx, window }
    }

    fn send(&mut self, event: PlatformInput) {
        self.cx
            .update_window(self.window, |_, window, cx| {
                window.dispatch_event(event, cx);
            })
            .expect("the window is open");
        self.cx.run_until_parked();
    }

    fn point_at(&mut self, position: Point<Pixels>) {
        self.send(PlatformInput::MouseMove(MouseMoveEvent {
            position,
            pressed_button: None,
            modifiers: Modifiers::default(),
        }));
    }

    fn click(&mut self, position: Point<Pixels>) {
        self.press(position, 1);
    }

    /// The press of a click, `click_count` of them so far.
    fn press(&mut self, position: Point<Pixels>, click_count: usize) {
        let (button, modifiers) = (MouseButton::Left, Modifiers::default());
        self.point_at(position);
        self.send(PlatformInput::MouseDown(MouseDownEvent {
            button,
            position,
            modifiers,
            click_count,
            first_mouse: false,
        }));
        self.send(PlatformInput::MouseUp(MouseUpEvent { button, position, modifiers, click_count }));
    }

    /// Lets time pass in short steps, since what waits looks at the clock again and again.
    fn wait(&mut self, seconds: u32) {
        for _ in 0..seconds * 20 {
            self.cx.advance_clock(Duration::from_millis(50));
            self.cx.run_until_parked();
        }
    }

    /// How many toasts are shown.
    fn toasts(&mut self) -> usize {
        self.cx.update_window(self.window, |_, window, cx| window.notifications(cx).len()).expect("the window is open")
    }

    /// Every pixel of the window.
    fn picture(&mut self) -> Vec<u8> {
        self.cx.capture_screenshot(self.window).expect("a picture").into_raw()
    }

    /// The colour of the picture at `position`.
    fn color(&mut self, position: Point<Pixels>) -> [u8; 4] {
        let image = self.cx.capture_screenshot(self.window).expect("a picture");
        #[allow(
            clippy::cast_possible_truncation,
            clippy::cast_sign_loss,
            clippy::cast_precision_loss,
            reason = "a pixel"
        )]
        let at = |v: Pixels| (f32::from(v) * image.width() as f32 / 400.0) as u32;
        image.get_pixel(at(position.x), at(position.y)).0
    }
}

/// On the field, on a row of the menu clear of its words, and beside everything.
const FIELD: Point<Pixels> = Point { x: px(100.0), y: px(15.0) };
const ROW: Point<Pixels> = Point { x: px(110.0), y: px(88.0) };

#[test]
fn a_second_click_on_the_field_shuts_the_menu() {
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, One);
    let shut = screen.color(ROW);
    screen.click(FIELD);
    assert_ne!(screen.color(ROW), shut, "the first click opens it");
    screen.click(FIELD);
    assert_eq!(screen.color(ROW), shut, "the second click shuts it");
    screen.click(FIELD);
    assert_ne!(screen.color(ROW), shut, "the third click opens it again");
    screen.click(point(px(390.0), px(290.0)));
    assert_eq!(screen.color(ROW), shut, "a click elsewhere shuts it");
    screen.click(FIELD);
    assert_ne!(screen.color(ROW), shut, "and the next click on the field opens it");
}

#[test]
fn the_row_under_the_pointer_stands_out_in_every_theme() {
    for theme in THEMES {
        for shade in [Shade::Dark, Shade::Light] {
            let mut screen = Screen::new(theme, shade, One);
            screen.click(FIELD);
            let still = screen.color(ROW);
            screen.point_at(ROW);
            let pointed = screen.color(ROW);
            let apart: u32 = still.iter().zip(pointed).map(|(a, b)| u32::from(a.abs_diff(b))).sum();
            assert!(apart >= 24, "{} {shade:?}: {still:?} and {pointed:?}", theme.name);
        }
    }
}

/// A window whose one button answers with a toast.
struct Answers;

impl Render for Answers {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        WindowFrame::new().child(Button::new("copy", "Copy").on_click(|window, cx| {
            Toast::done("Copied 2 files; press Ctrl + V to send").show(window, cx);
        }))
    }
}

/// A window with a title bar, which counts how often it is closed while an answer is up.
struct Closing(Rc<Cell<u32>>);

impl Render for Closing {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let closed = self.0.clone();
        WindowFrame::new()
            .child(TitleBar::new("Edit", move |_, _| closed.set(closed.get() + 1)))
            .child(Button::new("copy", "Copy").on_click(|window, cx| Toast::done("Copied").show(window, cx)))
    }
}

#[test]
fn a_toast_leaves_the_title_bar_free() {
    let closed = Rc::new(Cell::new(0));
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Closing(closed.clone()));
    let still = screen.color(point(px(300.0), px(44.0)));
    screen.click(point(px(30.0), px(63.0)));
    assert_eq!(screen.toasts(), 1);
    screen.wait(1);
    assert_eq!(screen.color(point(px(300.0), px(44.0))), still, "nothing of it is over the title bar");
    screen.click(point(px(376.0), px(24.0)));
    assert_eq!(closed.get(), 1, "the window closes while the toast is up");
}

#[test]
fn under_the_bar_of_the_system_a_toast_stands_at_the_top() {
    let closed = Rc::new(Cell::new(0));
    let github = theme("github").expect("the theme");
    let mut screen = Screen::new(github, Shade::Dark, Closing(closed));
    screen.cx.update(|cx| Look::set(Look::new(github, Shade::Dark, &COMFORTABLE).with_system_title_bar(), cx));
    let high = point(px(300.0), px(32.0));
    let still = screen.color(high);
    screen.click(point(px(30.0), px(63.0)));
    screen.wait(1);
    assert_ne!(screen.color(high), still);
}

/// On the button, on the toast in the upper right corner and beside both.
const BUTTON: Point<Pixels> = Point { x: px(30.0), y: px(15.0) };
const TOAST: Point<Pixels> = Point { x: px(200.0), y: px(80.0) };
const BESIDE: Point<Pixels> = Point { x: px(10.0), y: px(250.0) };

#[test]
fn a_toast_leaves_by_itself_but_not_under_the_pointer() {
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Answers);
    assert_eq!(screen.toasts(), 0);
    screen.click(BUTTON);
    assert_eq!(screen.toasts(), 1, "the press is answered");
    screen.click(BUTTON);
    assert_eq!(screen.toasts(), 1, "the same answer takes the place of the first");
    screen.wait(3);
    screen.point_at(TOAST);
    screen.wait(20);
    assert_eq!(screen.toasts(), 1, "it stays while it is pointed at");
    screen.point_at(BESIDE);
    screen.wait(7);
    assert_eq!(screen.toasts(), 0, "then it leaves");
}

/// One tile over the whole window, which counts how often it is picked and opened.
struct Tile {
    picked: Rc<Cell<u32>>,
    opened: Rc<Cell<u32>>,
}

impl Render for Tile {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let (picked, opened) = (self.picked.clone(), self.opened.clone());
        MediaTile::new("one", |_| Empty.into_any_element(), "Empty cart", move |_, _| picked.set(picked.get() + 1))
            .on_open(move |_, _| opened.set(opened.get() + 1))
    }
}

#[test]
fn a_click_picks_a_tile_and_a_double_click_opens_it() {
    let (picked, opened) = (Rc::new(Cell::new(0)), Rc::new(Cell::new(0)));
    let tile = Tile { picked: picked.clone(), opened: opened.clone() };
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, tile);
    let middle = point(px(200.0), px(120.0));
    screen.click(middle);
    assert_eq!((picked.get(), opened.get()), (1, 0));
    screen.press(middle, 2);
    assert_eq!((picked.get(), opened.get()), (1, 1));
}
/// A slider at half its way, which keeps what it is dragged to.
struct Volume(Rc<Cell<f32>>);

impl Render for Volume {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let value = self.0.clone();
        div().w(px(400.0)).child(SliderRow::new("volume", "Volume", "", 0.5, move |to, _, _| value.set(*to)))
    }
}

#[test]
fn a_dragged_thumb_tells_how_far_along_it_is() {
    let value = Rc::new(Cell::new(0.5));
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Volume(value.clone()));
    let (from, to) = (point(px(200.0), px(44.0)), point(px(300.0), px(44.0)));
    let (button, modifiers) = (MouseButton::Left, Modifiers::default());
    screen.point_at(from);
    screen.send(PlatformInput::MouseDown(MouseDownEvent {
        button,
        position: from,
        modifiers,
        click_count: 1,
        first_mouse: false,
    }));
    for position in [point(px(230.0), px(44.0)), to] {
        screen.send(PlatformInput::MouseMove(MouseMoveEvent { position, pressed_button: Some(button), modifiers }));
    }
    screen.send(PlatformInput::MouseUp(MouseUpEvent { button, position: to, modifiers, click_count: 1 }));
    assert!((value.get() - 0.75).abs() < 0.01, "three quarters of the way, not {}", value.get());
}
/// The handles of a box, which tell the one that was taken hold of.
struct Marked(Rc<Cell<Option<usize>>>);

impl Render for Marked {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let taken = self.0.clone();
        let bounds = Bounds { origin: point(px(50.0), px(50.0)), size: size(px(200.0), px(100.0)) };
        div().size_full().child(MarkHandles::sides("box", bounds, move |grab, _, _| taken.set(Some(grab.handle))))
    }
}

#[test]
fn a_handle_is_taken_hold_of_a_little_beside_it_and_the_mark_is_left_free() {
    let taken = Rc::new(Cell::new(None));
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Marked(taken.clone()));
    for (place, handle) in [((50.0, 50.0), 0), ((258.0, 142.0), 3), ((150.0, 50.0), 4), ((250.0, 100.0), 6)] {
        taken.set(None);
        screen.click(point(px(place.0), px(place.1)));
        assert_eq!(taken.get(), Some(handle));
    }
    taken.set(None);
    screen.click(point(px(150.0), px(100.0)));
    assert_eq!(taken.get(), None, "the middle belongs to the mark");
}

/// One tool that shows only its icon.
struct Told;

impl Render for Told {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let tool = ToolButton::new("undo", Icon::Undo2, "Undo", |_, _| {}).keys(["Ctrl", "Z"]);
        WindowFrame::new().child(div().p(px(20.0)).flex().child(Toolbar::new().child(tool)))
    }
}

#[test]
fn a_tool_tells_its_name_and_keys_while_it_is_pointed_at() {
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Told);
    let tool = point(px(46.0), px(46.0));
    let before = screen.picture();
    screen.point_at(tool);
    screen.wait(2);
    let told = screen.picture();
    let changed = before.iter().zip(&told).filter(|(a, b)| a != b).count();
    assert!(changed > 4_000, "more than the ground of the tool: {changed}");
    screen.point_at(point(px(390.0), px(290.0)));
    screen.wait(2);
    assert_eq!(screen.picture(), before, "it leaves with the pointer");
}

/// A tile that tells when it is pointed at, and one that cannot be used now.
struct Pointed {
    over: Rc<Cell<bool>>,
    pressed: Rc<Cell<u32>>,
}

impl Render for Pointed {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let (over, pressed, again) = (self.over.clone(), self.pressed.clone(), self.pressed.clone());
        let tile = |id, act: Rc<Cell<u32>>| {
            MediaTile::new(id, |_| Empty.into_any_element(), "A cat", move |_, _| act.set(act.get() + 1))
        };
        div()
            .flex()
            .child(div().w(px(200.0)).child(tile("one", pressed).pale(true).on_point(move |on, _, _| over.set(*on))))
            .child(div().w(px(200.0)).child(tile("two", again).disabled()))
    }
}

#[test]
fn a_tile_tells_that_it_is_pointed_at_and_a_disabled_one_is_not_pressed() {
    let (over, pressed) = (Rc::new(Cell::new(false)), Rc::new(Cell::new(0)));
    let view = Pointed { over: over.clone(), pressed: pressed.clone() };
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, view);
    screen.point_at(point(px(100.0), px(60.0)));
    assert!(over.get(), "the pointer came");
    screen.click(point(px(100.0), px(60.0)));
    assert_eq!(pressed.get(), 1, "a pale one can be pressed");
    screen.click(point(px(300.0), px(60.0)));
    assert_eq!(pressed.get(), 1, "a disabled one cannot");
    assert!(!over.get(), "the pointer left");
}
