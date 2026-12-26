//! Opens, points at and shuts the menu of a `Select` with the mouse, without a screen.
#![cfg(target_os = "linux")]

use std::sync::Arc;

use allied_gpui::{Assets, Look, Select};
use am_tokens::Shade;
use am_tokens::window::{COMFORTABLE, THEMES, WindowTheme, theme};
use gpui_kit::{
    AnyWindowHandle, AppContext, Context, HeadlessAppContext, IntoElement, Modifiers, MouseButton, MouseDownEvent,
    MouseMoveEvent, MouseUpEvent, ParentElement, Pixels, PlatformInput, Point, Render, Styled, Window, div, point, px,
    size,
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
    fn new(theme: &WindowTheme, shade: Shade) -> Self {
        let mut cx = HeadlessAppContext::with_platform(
            gpui_kit::platform::current_platform(true).text_system(),
            Arc::new(Assets),
            gpui_kit::platform::current_headless_renderer,
        );
        cx.update(allied_gpui::init).expect("the typefaces load");
        cx.update(|cx| Look::set(Look::new(theme, shade, &COMFORTABLE), cx));
        let window = cx.open_window(size(px(400.0), px(300.0)), |_, cx| cx.new(|_| One)).expect("a window").into();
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
        let (button, modifiers) = (MouseButton::Left, Modifiers::default());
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
    let mut screen = Screen::new(theme("github").expect("the theme"), Shade::Dark);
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
            let mut screen = Screen::new(theme, shade);
            screen.click(FIELD);
            let still = screen.color(ROW);
            screen.point_at(ROW);
            let pointed = screen.color(ROW);
            let apart: u32 = still.iter().zip(pointed).map(|(a, b)| u32::from(a.abs_diff(b))).sum();
            assert!(apart >= 24, "{} {shade:?}: {still:?} and {pointed:?}", theme.name);
        }
    }
}
