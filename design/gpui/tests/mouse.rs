//! Uses components with the mouse, without a screen.
#![cfg(target_os = "linux")]

use std::cell::{Cell, RefCell};
use std::rc::Rc;
use std::sync::Arc;
use std::time::Duration;

use allied_gpui::{
    ActionRing, Assets, Button, EdgeTab, FileTab, FileTabs, HintSide, Icon, Look, MarkHandles, MediaTile, NumberField,
    OptionList, OptionRow, OrderList, Radio, RingAction, RingEdge, Select, SliderRow, Switch, Tabs, Timeline,
    TimelineBlock, TimelineGrip, TimelineMove, TimelineRow, TimelineRuler, TitleBar, Toast, ToolButton, Toolbar,
    ToolbarNote, TrimStrip, WindowFrame,
};
use am_tokens::Shade;
use am_tokens::window::{COMFORTABLE, THEMES, WindowTheme, theme};
use gpui_kit::base::Root;
use gpui_kit::component::WindowExt;
use gpui_kit::{
    AnyWindowHandle, App, AppContext, Bounds, Context, Empty, HeadlessAppContext, IntoElement, Keystroke, Modifiers,
    MouseButton, MouseDownEvent, MouseMoveEvent, MouseUpEvent, ParentElement, Pixels, PlatformInput, Point, Render,
    Styled, Window, div, point, px, size,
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

    /// A click with another button than the left one.
    fn press_with(&mut self, button: MouseButton, position: Point<Pixels>) {
        let modifiers = Modifiers::default();
        self.point_at(position);
        self.send(PlatformInput::MouseDown(MouseDownEvent {
            button,
            position,
            modifiers,
            click_count: 1,
            first_mouse: false,
        }));
        self.send(PlatformInput::MouseUp(MouseUpEvent { button, position, modifiers, click_count: 1 }));
    }

    /// Takes hold at `from` and goes over `to`, one after the other, without letting go.
    fn drag(&mut self, from: Point<Pixels>, to: &[Point<Pixels>], modifiers: Modifiers) {
        let button = MouseButton::Left;
        self.point_at(from);
        self.send(PlatformInput::MouseDown(MouseDownEvent {
            button,
            position: from,
            modifiers,
            click_count: 1,
            first_mouse: false,
        }));
        for position in to {
            self.send(PlatformInput::MouseMove(MouseMoveEvent {
                position: *position,
                pressed_button: Some(button),
                modifiers,
            }));
        }
    }

    /// A click of a hand that slips by a few pixels meanwhile.
    fn slip(&mut self, position: Point<Pixels>) {
        let to = point(position.x + px(3.0), position.y + px(1.0));
        self.drag(position, &[to], Modifiers::default());
        self.let_go(to);
    }

    fn let_go(&mut self, position: Point<Pixels>) {
        let (button, modifiers) = (MouseButton::Left, Modifiers::default());
        self.send(PlatformInput::MouseUp(MouseUpEvent { button, position, modifiers, click_count: 1 }));
    }

    fn keys(&mut self, keys: &'static str) {
        for key in keys.split(' ') {
            let key = Keystroke::parse(key).expect("a key");
            self.cx
                .update_window(self.window, |_, window, cx| {
                    window.dispatch_keystroke(key, cx);
                })
                .expect("the window is open");
            self.cx.run_until_parked();
        }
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
/// Two tiles in a narrow window, one with a name that does not fit.
struct Names;

/// Its last words say which file it is.
const LONG: &str = "Orders of December and of the whole week before it, Sample Store 2026-12-31 14-05-37";

impl Render for Names {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let tile = |id: &'static str, name: &'static str| {
            div().w(px(150.0)).child(MediaTile::new(id, |_| Empty.into_any_element(), name, |_, _| {}))
        };
        div().flex().gap(px(20.0)).child(tile("long", LONG)).child(tile("short", "Empty cart"))
    }
}

#[test]
fn only_a_name_that_is_cut_is_shown_whole_when_pointed_at() {
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Names);
    let bare = screen.picture();
    for (at, shown) in [(250.0, false), (80.0, true)] {
        screen.point_at(point(px(at), px(50.0)));
        screen.wait(1);
        assert_eq!(screen.picture() != bare, shown, "the tile at {at}");
    }
}

/// A bar with a tool after its words, in a place of the given width.
struct Noted(Rc<Cell<f32>>, Rc<Cell<u32>>);

impl Render for Noted {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let pressed = self.1.clone();
        let bar = Toolbar::new()
            .child(ToolbarNote::new("Press a mark to change it, or a tool to add one"))
            .child(ToolButton::new("more", Icon::Ellipsis, "More", move |_, _| pressed.set(pressed.get() + 1)));
        div().size_full().child(div().flex().w(px(self.0.get())).child(bar))
    }
}

#[test]
fn words_in_a_bar_give_way_to_its_tools_and_are_told_whole() {
    let (width, pressed) = (Rc::new(Cell::new(200.0)), Rc::new(Cell::new(0)));
    let mut screen =
        Screen::new(theme("github").expect("the theme"), Shade::Dark, Noted(width.clone(), pressed.clone()));
    screen.click(point(px(174.0), px(26.0)));
    assert_eq!(pressed.get(), 1, "the tool stays inside the bar");
    for (wide, shown) in [(200.0, true), (400.0, false)] {
        width.set(wide);
        screen.point_at(point(px(20.0), px(200.0)));
        screen.cx.update(App::refresh_windows);
        screen.wait(1);
        let bare = screen.picture();
        screen.point_at(point(px(60.0), px(26.0)));
        screen.wait(1);
        assert_eq!(screen.picture() != bare, shown, "in {wide}");
    }
}

/// A tool near the right edge that tells its name to the left.
struct Edged;

impl Render for Edged {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let tool = ToolButton::new("mic", Icon::Microphone, "Microphone", |_, _| {}).hint_side(HintSide::Left);
        let bar = Toolbar::new().upright().child(tool);
        div()
            .size_full()
            .bg(Look::of(cx).color.surface_ground)
            .child(div().absolute().top(px(100.0)).right(px(10.0)).child(bar))
    }
}

#[test]
fn a_hint_stands_on_the_side_that_is_asked_for() {
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Edged);
    let (left, under) = (point(px(315.0), px(126.0)), point(px(364.0), px(165.0)));
    let bare = [left, under].map(|at| screen.color(at));
    screen.point_at(point(px(374.0), px(130.0)));
    screen.wait(1);
    let told = [left, under].map(|at| screen.color(at));
    assert_ne!(told[0], bare[0], "beside the tool");
    assert_eq!(told[1], bare[1], "and not under it");
}

/// A row that tells where something is kept, in a place of the given width.
struct Kept(Rc<Cell<f32>>);

impl Render for Kept {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let row = OptionRow::new("Videos", div()).path("/home/lan/Videos/Recordings of the shop");
        div().size_full().child(div().w(px(self.0.get())).child(OptionList::new([row])))
    }
}

#[test]
fn a_path_that_is_cut_is_shown_whole_when_pointed_at() {
    for (wide, shown) in [(160.0, true), (380.0, false)] {
        let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Kept(Rc::new(Cell::new(wide))));
        screen.point_at(point(px(60.0), px(200.0)));
        screen.wait(1);
        let bare = screen.picture();
        screen.point_at(point(px(60.0), px(30.0)));
        let pointed = screen.picture();
        screen.wait(1);
        assert_eq!(screen.picture() != pointed, shown, "in {wide}");
        assert_ne!(bare, pointed, "the row itself is pointed at");
    }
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
    for (place, handle) in [((50.0, 50.0), 0), ((256.0, 144.0), 3), ((150.0, 50.0), 4), ((250.0, 100.0), 6)] {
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

/// The handles of a box this large, and whether it is being moved.
struct Sized(Rc<Cell<Option<usize>>>, f32, bool);

impl Render for Sized {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let taken = self.0.clone();
        let bounds = Bounds { origin: point(px(100.0), px(100.0)), size: size(px(self.1), px(self.1)) };
        let handles = MarkHandles::sides("box", bounds, move |grab, _, _| taken.set(Some(grab.handle)));
        div().size_full().child(handles.turning().moving(self.2))
    }
}

#[test]
fn a_small_mark_has_fewer_handles_and_its_middle_stays_free() {
    let grabbed = |side: f32, moving: bool, place: (f32, f32)| {
        let taken = Rc::new(Cell::new(None));
        let mut screen =
            Screen::new(theme("github").expect("the theme"), Shade::Dark, Sized(taken.clone(), side, moving));
        screen.click(point(px(place.0), px(place.1)));
        taken.get()
    };
    assert_eq!(grabbed(60.0, false, (130.0, 100.0)), Some(4), "there is room for the middle of a side");
    assert_eq!(grabbed(30.0, false, (115.0, 100.0)), None, "here there is not");
    assert_eq!(grabbed(30.0, false, (130.0, 130.0)), Some(3), "but its corners are there");
    assert_eq!(grabbed(30.0, false, (115.0, 115.0)), None, "and the middle moves it");
    assert_eq!(grabbed(16.0, false, (100.0, 100.0)), None, "a very small one");
    assert_eq!(grabbed(16.0, false, (124.0, 124.0)), Some(3), "keeps one, outside of it");
    assert_eq!(grabbed(60.0, false, (176.0, 84.0)), Some(8), "it is turned from outside its corner");
    assert_eq!(grabbed(60.0, true, (130.0, 100.0)), None, "nothing stands in the way while it moves");
}

/// What the app was told of a block, and how often it was let go.
#[derive(Default)]
struct Heard {
    moved: Cell<Option<TimelineMove>>,
    sought: Cell<f32>,
    let_go: Cell<u32>,
}

/// One row with one block from a quarter to a half of it, under its times.
struct Cut(Rc<Heard>);

impl Render for Cut {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let (moved, gone, sought) = (self.0.clone(), self.0.clone(), self.0.clone());
        let block = TimelineBlock::new("zoom", "2×", (0.25, 0.5), |_, _| {})
            .selected(true)
            .on_move(0.01, move |to, _, _| moved.moved.set(Some(*to)))
            .on_end(move |_, _| gone.let_go.set(gone.let_go.get() + 1));
        let ruler = TimelineRuler::new("times", 0.1, 0.01, [(0.0, "0:00")], move |to, _, _| sought.sought.set(to.at));
        div()
            .w(px(400.0))
            .child(Timeline::new(0.1).child(ruler).child(TimelineRow::new(Icon::ZoomIn, "Zoom").child(block)))
    }
}

/// One block as wide as its row, with or without its length beside the name.
struct Long(Rc<Cell<(f32, bool)>>);

impl Render for Long {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let (wide, told) = self.0.get();
        let block = TimelineBlock::new("hidden", "Hidden", (0.0, 1.0), |_, _| {}).icon(Icon::ZoomIn);
        let block = if told { block.detail("44 s") } else { block };
        div().size_full().child(div().w(px(112.0 + wide)).child(TimelineRow::new(Icon::ZoomIn, "Hidden").child(block)))
    }
}

#[test]
fn a_narrow_block_keeps_its_name_whole_and_leaves_its_length_out() {
    let asked = Rc::new(Cell::new((0.0, false)));
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Long(asked.clone()));
    let mut shown = |wide, told| {
        asked.set((wide, told));
        screen.cx.update(App::refresh_windows);
        screen.point_at(point(px(20.0), px(200.0)));
        screen.wait(1);
        screen.picture()
    };
    assert!(shown(200.0, true) != shown(200.0, false), "there is room for both");
    assert!(shown(90.0, true) == shown(90.0, false), "the length would cut the name");
}

#[test]
fn a_block_tells_where_its_end_is_dragged_to_and_that_it_was_let_go() {
    let heard = Rc::new(Heard::default());
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Cut(heard.clone()));
    // the names take 112 of the 400, the times 36 and the gap 4
    let at = |share: f32| point(px(112.0 + 288.0 * share), px(56.0));
    let near =
        |span: (f32, f32), (start, end): (f32, f32)| (span.0 - start).abs() < 0.01 && (span.1 - end).abs() < 0.01;
    let end = point(at(0.5).x - px(4.0), at(0.5).y);
    let to = point(at(0.75).x - px(4.0), at(0.75).y);
    screen.drag(end, &[at(0.6), to], Modifiers::default());
    let moved = heard.moved.get().expect("it was moved");
    assert!(moved.grip == TimelineGrip::End && !moved.free && near(moved.span, (0.25, 0.75)), "{moved:?}");
    assert_eq!(heard.let_go.get(), 0, "it is still held");
    screen.let_go(to);
    assert_eq!(heard.let_go.get(), 1);
    screen.drag(at(0.4), &[at(0.5), at(0.6)], Modifiers { alt: true, ..Modifiers::default() });
    screen.let_go(at(0.6));
    let moved = heard.moved.get().expect("it was moved");
    assert!(moved.grip == TimelineGrip::Whole && moved.free && near(moved.span, (0.45, 0.7)), "{moved:?}");
    screen.keys("right shift-left");
    let moved = heard.moved.get().expect("it was moved");
    assert!(moved.free && near(moved.span, (0.15, 0.4)), "ten steps back: {moved:?}");
    screen.click(point(at(0.8).x, px(8.0)));
    assert!((heard.sought.get() - 0.8).abs() < 0.01, "the times lead there: {}", heard.sought.get());
}

/// A strip whose end is dragged.
struct Trimmed(Rc<Cell<(u32, u32)>>, Rc<Cell<u32>>);

impl Render for Trimmed {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let (value, gone) = (self.0.clone(), self.1.clone());
        let frames = |_| div().h(px(48.0)).into_any_element();
        div().w(px(400.0)).child(
            TrimStrip::new("trim", frames, 100, (0, 100), move |to, _, _| value.set(to.value))
                .marks([40, 100])
                .on_end(move |_, _| gone.set(gone.get() + 1)),
        )
    }
}

#[test]
fn an_end_of_the_strip_is_dragged_and_let_go() {
    let (value, gone) = (Rc::new(Cell::new((0, 100))), Rc::new(Cell::new(0)));
    let mut screen =
        Screen::new(theme("github").expect("the theme"), Shade::Dark, Trimmed(value.clone(), gone.clone()));
    let to = point(px(300.0), px(24.0));
    screen.drag(point(px(394.0), px(24.0)), &[point(px(350.0), px(24.0)), to], Modifiers::default());
    assert_eq!((value.get(), gone.get()), ((0, 75), 0));
    screen.let_go(to);
    assert_eq!(gone.get(), 1);
}

#[test]
fn a_handle_keeps_its_distance_to_the_pointer_and_leaves_the_mark_on_it_in_sight() {
    let github = theme("github").expect("the theme");
    let (value, gone) = (Rc::new(Cell::new((0, 100))), Rc::new(Cell::new(0)));
    let mut screen = Screen::new(github, Shade::Dark, Trimmed(value.clone(), gone.clone()));
    for held in [389.0, 399.0] {
        let to = point(px(held - 4.0), px(24.0));
        screen.drag(point(px(held), px(24.0)), &[to, to], Modifiers::default());
        screen.let_go(to);
        assert_eq!(value.get(), (0, 99), "one step, wherever the handle is held: {held}");
    }
    assert_ne!(screen.color(point(px(394.0), px(4.0))), screen.color(point(px(394.0), px(40.0))), "the flag is on it");
    assert_eq!(gone.get(), 2);
}

/// The size of words, which the app keeps.
struct Number(Rc<Cell<f32>>);

impl Render for Number {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let value = self.0.clone();
        let change = move |to: &f32, window: &mut Window, _: &mut App| {
            value.set(*to);
            window.refresh();
        };
        let field = NumberField::new("size", "Size", self.0.get(), (6.0, 200.0), change).presets([12.0, 24.0]);
        div().flex().child(field)
    }
}

#[test]
fn a_number_is_stepped_typed_and_picked() {
    let value = Rc::new(Cell::new(18.0));
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Number(value.clone()));
    let is = |expected: f32| (value.get() - expected).abs() < f32::EPSILON;
    screen.click(point(px(12.0), px(14.0)));
    assert!(is(17.0), "one less: {}", value.get());
    screen.click(point(px(42.0), px(14.0)));
    screen.keys("up shift-up");
    assert!(is(28.0), "one and ten more: {}", value.get());
    screen.keys("ctrl-a 4 1 enter");
    assert!(is(41.0), "typed: {}", value.get());
    screen.keys("ctrl-a 9 9 9 enter");
    assert!(is(200.0), "no more than the largest: {}", value.get());
    screen.keys("ctrl-a x enter");
    assert!(is(200.0), "no number: {}", value.get());
    screen.click(point(px(94.0), px(14.0)));
    screen.click(point(px(94.0), px(56.0)));
    assert!(is(12.0), "picked: {}", value.get());
}

/// Two rows, the second of which cannot be chosen now.
struct Rows(Rc<Cell<u32>>);

impl Render for Rows {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let count = self.0.clone();
        let row = |label: &'static str, off: bool| {
            let pressed = count.clone();
            let act = move |_: &mut Window, _: &mut App| pressed.set(pressed.get() + 1);
            OptionRow::new(label, Radio::new(label, !off, |_, _| {}).disabled(off)).disabled(off).on_press(act)
        };
        div().w(px(400.0)).child(OptionList::new([row("Quick video", false), row("Edit first", true)]))
    }
}

#[test]
fn a_row_is_pressed_anywhere_unless_it_is_disabled() {
    let pressed = Rc::new(Cell::new(0));
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Rows(pressed.clone()));
    screen.click(point(px(100.0), px(18.0)));
    assert_eq!(pressed.get(), 1);
    screen.click(point(px(100.0), px(56.0)));
    assert_eq!(pressed.get(), 1);
}

/// Tabs that tell what was done with them; their order and the chosen one are the app's to keep.
struct Files {
    names: Rc<RefCell<Vec<&'static str>>>,
    chosen: Rc<Cell<usize>>,
    width: Rc<Cell<f32>>,
    told: Rc<RefCell<Vec<String>>>,
}

impl Files {
    fn new(names: Vec<&'static str>) -> Self {
        Self {
            names: Rc::new(RefCell::new(names)),
            chosen: Rc::default(),
            width: Rc::new(Cell::new(400.0)),
            told: Rc::default(),
        }
    }
}

impl Render for Files {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (chosen, told) = (self.chosen.clone(), self.told.clone());
        let (closed, asked, view) = (told.clone(), told.clone(), cx.entity());
        let (names, placed) = (self.names.clone(), self.chosen.clone());
        let tabs: Vec<_> = self.names.borrow().iter().map(|name| FileTab::new(*name, Icon::Image)).collect();
        let row = FileTabs::new("files", tabs, self.chosen.get(), move |index, _, cx| {
            told.borrow_mut().push(format!("choose {index}"));
            chosen.set(*index);
            view.update(cx, |_, cx| cx.notify());
        })
        .on_close(move |index, _, _| closed.borrow_mut().push(format!("close {index}")))
        .on_menu(move |menu, _, _| asked.borrow_mut().push(format!("menu {}", menu.index)))
        .on_order(move |(from, to), window, _| {
            let one = names.borrow_mut().remove(*from);
            names.borrow_mut().insert(*to, one);
            placed.set(*to);
            window.refresh();
        })
        .crowd(div().w(px(40.0)).h(px(20.0)).bg(gpui_kit::rgb(0x00ff_0000)))
        .end(div().w(px(40.0)).h(px(20.0)).bg(gpui_kit::rgb(0x0000_ff00)));
        let row = div().w(px(self.width.get())).child(row);
        div().size_full().bg(Look::of(cx).color.surface_ground).child(row)
    }
}

/// Where the end of the row is, and what stands before it while the tabs do not fit.
const END: Point<Pixels> = Point { x: px(372.0), y: px(18.0) };
const CROWD: Point<Pixels> = Point { x: px(328.0), y: px(18.0) };

#[test]
fn a_tab_is_chosen_closed_and_asked_for_its_menu() {
    let files = Files::new(vec!["One", "Two"]);
    let told = files.told.clone();
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, files);
    let said = || std::mem::take(&mut *told.borrow_mut());
    let (one, two) = (point(px(40.0), px(18.0)), point(px(130.0), px(18.0)));
    screen.click(point(px(73.0), px(18.0)));
    assert_eq!(said(), ["close 0"], "closing a tab does not choose it too");
    screen.click(two);
    assert_eq!(said(), ["choose 1"]);
    screen.press_with(MouseButton::Right, one);
    assert_eq!(said(), ["menu 0"]);
    screen.press_with(MouseButton::Middle, one);
    assert_eq!(said(), ["close 0"]);
    screen.click(two);
    said();
    screen.keys("right left end home");
    assert_eq!(
        said(),
        ["choose 0", "choose 1", "choose 1", "choose 0"],
        "the keys go around and stay with the chosen tab"
    );
}

#[test]
fn a_row_that_is_full_says_so_and_brings_the_chosen_tab_into_sight() {
    let github = theme("github").expect("the theme");
    let red = |[r, g, _, _]: [u8; 4]| r > 200 && g < 60;
    let mut few = Screen::new(github, Shade::Dark, Files::new(vec!["One", "Two"]));
    few.wait(1);
    assert!(!red(few.color(CROWD)), "two tabs fit");
    let many = Files::new(vec!["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"]);
    many.chosen.set(7);
    let told = many.told.clone();
    let mut full = Screen::new(github, Shade::Dark, many);
    full.wait(1);
    assert!(red(full.color(CROWD)), "eight do not");
    let [_, green, _, _] = full.color(END);
    assert!(green > 200, "the end stays in its place");
    full.click(point(px(250.0), px(18.0)));
    assert_eq!(*told.borrow(), ["choose 7"], "the last tab is in sight");
    full.click(point(px(284.0), px(18.0)));
    assert_eq!(told.borrow().last().map(String::as_str), Some("close 7"), "to its very end, beside what came later");
}

#[test]
fn the_chosen_tab_stays_in_sight_when_the_row_becomes_narrower() {
    let files = Files::new(vec!["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"]);
    files.chosen.set(7);
    let (told, width) = (files.told.clone(), files.width.clone());
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, files);
    screen.wait(1);
    width.set(240.0);
    screen.click(point(px(250.0), px(18.0)));
    screen.wait(1);
    told.borrow_mut().clear();
    screen.click(point(px(90.0), px(18.0)));
    assert_eq!(*told.borrow(), ["choose 7"]);
    screen.click(point(px(124.0), px(18.0)));
    assert_eq!(told.borrow().last().map(String::as_str), Some("close 7"), "to its very end");
}

#[test]
fn a_tab_is_dragged_to_its_new_place_and_moved_with_the_keys() {
    let files = Files::new(vec!["One", "Two", "Three"]);
    let (names, chosen, told) = (files.names.clone(), files.chosen.clone(), files.told.clone());
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, files);
    let at = |x: f32| point(px(x), px(18.0));
    screen.drag(at(130.0), &[at(126.0), at(60.0), at(20.0)], Modifiers::default());
    screen.let_go(at(20.0));
    assert_eq!(*names.borrow(), ["Two", "One", "Three"]);
    assert_eq!((chosen.get(), told.borrow().join(" ")), (0, "choose 1".to_owned()), "a drag chooses the tab");
    screen.keys("alt-right alt-right alt-right");
    assert_eq!(*names.borrow(), ["One", "Three", "Two"], "the last place is the end");
    screen.keys("alt-left");
    assert_eq!((names.borrow().join(" "), chosen.get()), ("One Two Three".to_owned(), 1));
    told.borrow_mut().clear();
    screen.drag(at(73.0), &[at(90.0), at(250.0)], Modifiers::default());
    screen.let_go(at(250.0));
    assert_eq!(names.borrow().join(" "), "One Two Three", "a tab is not dragged by its cross");
    assert!(told.borrow().is_empty());
    screen.slip(at(70.0));
    assert_eq!(*told.borrow(), ["close 0"], "a hand that slips on the cross still closes the tab");
}

#[test]
fn a_tab_held_at_the_end_of_a_full_row_goes_on_to_the_last_place() {
    let files = Files::new(vec!["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"]);
    let names = files.names.clone();
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, files);
    screen.wait(1);
    let (first, end) = (point(px(40.0), px(18.0)), point(px(295.0), px(18.0)));
    screen.drag(first, &[point(px(60.0), px(18.0)), end], Modifiers::default());
    screen.wait(3);
    assert_eq!(names.borrow().last(), Some(&"One"));
    screen.let_go(end);
    screen.wait(1);
    let order = names.borrow().join(" ");
    screen.point_at(first);
    screen.wait(1);
    assert_eq!(names.borrow().join(" "), order, "let go, it stays");
}

/// A switch that can be turned, over one that cannot.
struct Turned(Rc<Cell<u32>>);

impl Render for Turned {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let switch = |id: &'static str, off: bool| {
            let turned = self.0.clone();
            Switch::new(id, false, move |_, _, _| turned.set(turned.get() + 1)).disabled(off)
        };
        div().size_full().flex().flex_col().child(switch("one", false)).child(switch("two", true))
    }
}

#[test]
fn a_disabled_switch_is_not_turned() {
    let turned = Rc::new(Cell::new(0));
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Turned(turned.clone()));
    screen.click(point(px(16.0), px(10.0)));
    assert_eq!(turned.get(), 1);
    screen.click(point(px(16.0), px(30.0)));
    assert_eq!(turned.get(), 1);
}

/// Parts of a page, and the chosen one.
struct Parts(Rc<Cell<usize>>);

impl Render for Parts {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let chosen = self.0.clone();
        div().size_full().child(Tabs::new("parts", ["One", "Two", "Three"], self.0.get(), move |to, window, _| {
            chosen.set(*to);
            window.refresh();
        }))
    }
}

#[test]
fn a_part_of_a_page_is_chosen_with_the_mouse_and_the_keys() {
    let chosen = Rc::new(Cell::new(0));
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark, Parts(chosen.clone()));
    screen.click(point(px(55.0), px(18.0)));
    assert_eq!(chosen.get(), 1);
    screen.keys("right right");
    assert_eq!(chosen.get(), 0, "the keys go around");
    screen.keys("end");
    assert_eq!(chosen.get(), 2);
}

/// A ring in the middle of the window, a line at its left edge, and what was done with them.
struct AtHand {
    pointed: AimedAt,
    done: Done,
}

impl Render for AtHand {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let look = Look::of(cx);
        let (pointed, chosen, rested) = (self.pointed.clone(), self.done.clone(), self.done.clone());
        let ring =
            [Icon::Camera, Icon::Record, Icon::Microphone, Icon::Cut].into_iter().zip(["One", "Two", "Three", "Four"]);
        let ring = ring.fold(
            ActionRing::new(
                "ring",
                "Open",
                div(),
                self.pointed.get(),
                move |at, window, _| {
                    pointed.set(*at);
                    window.refresh();
                },
                move |at, _, _| chosen.borrow_mut().push(format!("{at:?}")),
            ),
            |ring, (icon, label)| ring.action(RingAction::new(icon, label)),
        );
        div()
            .size_full()
            .relative()
            .bg(look.color.surface_ground)
            .flex()
            .items_center()
            .justify_center()
            .child(ring)
            .child(
                div().absolute().left_0().top(px(20.0)).child(
                    EdgeTab::new("line", RingEdge::Left, div())
                        .on_rest(move |_, _| rested.borrow_mut().push("rested".to_owned())),
                ),
            )
    }
}

type AimedAt = Rc<Cell<Option<usize>>>;
type Done = Rc<RefCell<Vec<String>>>;

fn at_hand() -> (Screen, AimedAt, Done) {
    let (pointed, done) = (Rc::new(Cell::new(None)), Rc::new(RefCell::new(Vec::new())));
    let view = AtHand { pointed: pointed.clone(), done: done.clone() };
    (Screen::new(THEMES[0], Shade::Dark, view), pointed, done)
}

#[test]
fn a_ring_chooses_by_direction_and_the_middle_takes_what_is_pointed_at() {
    let (mut screen, pointed, done) = at_hand();
    for (to, at) in
        [((200.0, 5.0), Some(0)), ((395.0, 150.0), Some(1)), ((230.0, 150.0), Some(1)), ((205.0, 152.0), None)]
    {
        screen.point_at(point(px(to.0), px(to.1)));
        assert_eq!(pointed.get(), at, "{to:?}");
    }
    screen.click(point(px(205.0), px(152.0)));
    screen.click(point(px(200.0), px(200.0)));
    screen.click(point(px(200.0), px(233.0)));
    assert_eq!(*done.borrow(), ["None", "Some(2)", "Some(2)"]);
}

#[test]
fn the_line_on_the_edge_opens_only_when_the_pointer_rests_there() {
    let (mut screen, _, done) = at_hand();
    let (line, beside) = (point(px(2.0), px(40.0)), point(px(40.0), px(40.0)));
    screen.point_at(line);
    screen.point_at(beside);
    screen.wait(1);
    assert!(done.borrow().is_empty(), "passing over it opens nothing");
    screen.drag(beside, &[line], Modifiers::default());
    screen.wait(1);
    assert!(done.borrow().is_empty(), "nor does a drag that ends there");
    screen.let_go(beside);
    screen.point_at(beside);
    screen.point_at(line);
    screen.wait(1);
    assert_eq!(*done.borrow(), ["rested"]);
}

struct Ordered(Rc<RefCell<Vec<&'static str>>>, Rc<Cell<usize>>);

impl Render for Ordered {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let (items, chosen, taken) = (self.0.clone(), self.1.clone(), self.0.clone());
        let list = OrderList::new(
            "list",
            self.0.borrow().iter().map(|label| (Icon::Camera, *label)).collect::<Vec<_>>(),
            Some(self.1.get()),
            move |at, window, _| {
                chosen.set(*at);
                window.refresh();
            },
            move |(from, to), window, _| {
                let one = items.borrow_mut().remove(*from);
                items.borrow_mut().insert(*to, one);
                window.refresh();
            },
        )
        .on_remove("Take out", move |at, window, _| {
            taken.borrow_mut().remove(*at);
            window.refresh();
        });
        div().size_full().child(list)
    }
}

#[test]
fn a_row_is_dragged_to_its_new_place_and_moved_with_the_keys() {
    let items = Rc::new(RefCell::new(vec!["One", "Two", "Three", "Four"]));
    let mut screen = Screen::new(THEMES[0], Shade::Dark, Ordered(items.clone(), Rc::new(Cell::new(0))));
    let row = |n: f32| point(px(100.0), px(32.0 * n + 16.0));
    screen.drag(row(3.0), &[row(2.8), row(1.0), row(0.0)], Modifiers::default());
    screen.let_go(row(0.0));
    assert_eq!(*items.borrow(), ["Four", "One", "Two", "Three"]);
    screen.click(row(1.0));
    screen.keys("alt-down");
    assert_eq!(*items.borrow(), ["Four", "Two", "One", "Three"]);
    screen.point_at(row(1.0));
    screen.click(point(px(400.0 - 20.0), px(48.0)));
    assert_eq!(*items.borrow(), ["Four", "One", "Three"]);
    screen.slip(point(px(400.0 - 20.0), px(48.0)));
    assert_eq!(*items.borrow(), ["Four", "Three"], "a hand that slips on the cross still takes the row out");
}
