//! Draws every component in both grounds without a screen, checks that nothing is missing, and leaves the pictures in
//! `pictures` to be looked at.
#![cfg(target_os = "linux")]
#![allow(clippy::too_many_lines, reason = "one line per component")]

use std::path::Path;
use std::sync::Arc;

use allied_gpui::{
    ActionTile, Assets, Badge, BadgeTone, Button, ButtonSize, Checkbox, CountBadge, Countdown, EmptyState, Field,
    FloatingCard, Icon, Look, MediaTile, Note, NoteTone, OptionList, OptionRow, Progress, ProgressTone, ScreenNote,
    Segmented, Select, SelectionFrame, ShortcutList, ShortcutRow, StepRow, Styling, Swatches, Switch, TitleBar, Tone,
    ToolButton, Toolbar, ToolbarGrip, ToolbarSeparator, ToolbarStatus, TrimStrip, WindowBar, WindowFrame, WindowNav,
};
use am_tokens::Shade;
use am_tokens::window::{COMFORTABLE, theme};
use gpui_kit::component::input::InputState;
use gpui_kit::{
    AnyElement, App, AppContext, Bounds, Context, Entity, HeadlessAppContext, IntoElement, ParentElement, Pixels,
    Render, Styled, Window, div, point, px, rgb, size,
};

struct Gallery {
    name: Entity<InputState>,
    step: Entity<InputState>,
}

fn row(cx: &App, parts: Vec<AnyElement>) -> impl IntoElement {
    let look = Look::of(cx);
    div().flex().flex_wrap().items_center().gap(look.density.stack_gap).children(parts)
}

/// Stands in for a picture, with the corners a component asks for.
fn picture(corner: Pixels) -> AnyElement {
    div().size_full().min_h(px(60.0)).rounded(corner).bg(rgb(0x00ee_f0ec)).into_any_element()
}

/// The same across the top of a card.
fn cover(corner: Pixels) -> AnyElement {
    div().w_full().h(px(90.0)).rounded_t(corner).bg(rgb(0x00ee_f0ec)).into_any_element()
}

impl Render for Gallery {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let look = Look::of(cx);
        let d = &look.density;
        let body = div()
            .flex()
            .flex_col()
            .flex_1()
            .min_w_0()
            .gap(d.section_gap)
            .p(d.region_gap)
            .child(div().text(&look.text.heading_20).child("Every component"))
            .child(row(
                cx,
                vec![
                    Button::new("done", "Done").icon(Icon::Check).into_any_element(),
                    Button::new("save", "Save").icon(Icon::Save).tone(Tone::Secondary).into_any_element(),
                    Button::new("ghost", "Last region").tone(Tone::Ghost).into_any_element(),
                    Button::new("stop", "Stop").icon(Icon::Stop).tone(Tone::Danger).into_any_element(),
                    Button::new("off", "Off").tone(Tone::Secondary).disabled(true).into_any_element(),
                    Button::new("small", "Small").tone(Tone::Secondary).size(ButtonSize::Small).into_any_element(),
                    Button::new("link", "Open the library").tone(Tone::Link).into_any_element(),
                    Badge::done("Copied").into_any_element(),
                    Badge::new("Over 20 MB").tone(BadgeTone::Warning).into_any_element(),
                    ScreenNote::new("800 × 470").into_any_element(),
                    ScreenNote::done("Copied").into_any_element(),
                    CountBadge { value: 1, color: rgb(0x00e5_252a).into(), ink: rgb(0x00ff_ffff).into() }
                        .into_any_element(),
                    Countdown(3).into_any_element(),
                ],
            ))
            .child(
                div()
                    .flex()
                    .gap(d.row_gap)
                    .child(ActionTile::new("capture", Icon::Camera, "Capture", "Ctrl + Shift + 1", |_, _| {}).primary())
                    .child(ActionTile::new("record", Icon::Record, "Record", "Ctrl + Shift + 2", |_, _| {}).live()),
            )
            .child(row(
                cx,
                vec![
                    Segmented::new("source", ["Screen", "Window", "Region"], 2, |_, _, _| {}).into_any_element(),
                    div()
                        .w(look.part.field_narrow)
                        .child(Select::new("delay", ["No delay", "After 3 s"], 0, |_, _, _| {}))
                        .into_any_element(),
                    div().w(look.part.field_width).child(Field::new(&self.name, "Name")).into_any_element(),
                    Checkbox::new("machine", "Add details", true, |_, _, _| {}).into_any_element(),
                ],
            ))
            .child(row(
                cx,
                vec![
                    Toolbar::new()
                        .child(ToolbarGrip::new(|_, _, _| {}))
                        .child(ToolButton::new("box", Icon::Frame, "Box", |_, _| {}).show_label())
                        .child(ToolButton::new("arrow", Icon::Arrow, "Arrow", |_, _| {}).show_label().pressed(true))
                        .child(ToolbarSeparator)
                        .child(Swatches::new(
                            vec![("Red".into(), rgb(0x00e5_252a).into()), ("Green".into(), rgb(0x0012_924f).into())],
                            0,
                            |_, _, _| {},
                        ))
                        .child(ToolButton::new("undo", Icon::Undo, "Undo", |_, _| {}).disabled(true))
                        .into_any_element(),
                    Toolbar::new()
                        .framed()
                        .child(
                            ToolButton::new("mic", Icon::Microphone, "Microphone", |_, _| {}).show_label().switch(true),
                        )
                        .child(ToolButton::new("sound", Icon::Sound, "Sound", |_, _| {}).show_label().switch(false))
                        .child(ToolButton::new("keys", Icon::Keys, "Keys", |_, _| {}).show_label().switch(false))
                        .child(ToolButton::new("clicks", Icon::Click, "Clicks", |_, _| {}).show_label().switch(false))
                        .child(ToolButton::new("cam", Icon::Webcam, "Webcam", |_, _| {}).show_label().switch(false))
                        .into_any_element(),
                    Toolbar::new()
                        .child(ToolbarStatus { live: true, value: "00:42".into(), detail: "Recording".into() })
                        .into_any_element(),
                ],
            ))
            .child(OptionList::new([
                OptionRow::new("Microphone", Switch::new("mic", true, |_, _, _| {}))
                    .icon(Icon::Microphone)
                    .value("USB headset"),
                OptionRow::new("Hide keys", Switch::new("keys", false, |_, _, _| {}))
                    .icon(Icon::Keys)
                    .warning("Used by another app"),
            ]))
            .child(ShortcutList::new(
                "Everywhere",
                [
                    ShortcutRow::new("Take a picture").keys(["Ctrl", "Shift", "1"]),
                    ShortcutRow::new("Cancel").gesture("Right click").keys(["Esc"]),
                    ShortcutRow::new("Hide keys").unset("Not set"),
                    ShortcutRow::new("Record").keys(["Ctrl", "Shift", "2"]).warning("Taken by another program"),
                ],
            ))
            .child(TrimStrip::new("trim", picture, 144, (30, 110), |_, _, _| {}))
            .child(Progress(0.95, ProgressTone::Success))
            .child(Note::new("Over 20 MB; it will be refused").tone(NoteTone::Warning))
            .child(StepRow::new(1, &self.step, "What was done", "Remove").selected(true).on_remove(|_, _| {}))
            .child(
                div()
                    .flex()
                    .gap(d.section_gap)
                    .child(div().w(look.part.field_narrow).child(
                        MediaTile::new("one", picture, "Empty cart", |_, _| {}).tag("PNG").detail("Today, 11:15"),
                    ))
                    .child(div().w(look.part.field_narrow).child(
                        MediaTile::new("two", picture, "Error on ordering", |_, _| {}).tag("2:24").selected(true),
                    ))
                    .child(
                        FloatingCard::new("Copied", "Press Ctrl + V to send it")
                            .media(cover)
                            .action(Button::new("mark", "Annotate").tone(Tone::Secondary).size(ButtonSize::Small))
                            .on_close("Close", |_, _| {}),
                    )
                    .child(
                        div().relative().flex_1().bg(rgb(0x00ee_f0ec)).child(
                            SelectionFrame::new(Bounds {
                                origin: point(px(24.0), px(24.0)),
                                size: size(px(120.0), px(80.0)),
                            })
                            .handles(true)
                            .shade(),
                        ),
                    ),
            )
            .child(EmptyState { title: "Nothing matches".into(), hint: "Try another name".into() });
        WindowFrame::new()
            .child(
                TitleBar::new("Gallery", |_, _| {})
                    .icon(Icon::Camera.draw(d.icon_lg, look.color.text_secondary))
                    .status(Badge::done("Ready"))
                    .minimize(|_, _| {}),
            )
            .child(
                div()
                    .flex()
                    .flex_1()
                    .min_h_0()
                    .child(WindowNav::new(["Hotkeys", "Files", "General"], 0, |_, _, _| {}))
                    .child(body),
            )
            .child(WindowBar::bottom().child("2 selected").end(Button::new("copy", "Copy").icon(Icon::Copy)))
    }
}

#[test]
fn every_component_draws_on_both_grounds() {
    let mut cx = HeadlessAppContext::with_platform(
        gpui_kit::platform::current_platform(true).text_system(),
        Arc::new(Assets),
        gpui_kit::platform::current_headless_renderer,
    );
    cx.update(allied_gpui::init).expect("the typefaces load");
    let folder = Path::new(env!("CARGO_MANIFEST_DIR")).join("pictures");
    std::fs::create_dir_all(&folder).expect("a folder for the pictures");
    for (shade, name) in [(Shade::Dark, "dark"), (Shade::Light, "light")] {
        let github = theme("github").expect("the theme");
        cx.update(|cx| Look::set(Look::new(github, shade, &COMFORTABLE), cx));
        let window = cx
            .open_window(size(px(1100.0), px(1400.0)), |window, cx| {
                let name = cx.new(|cx| InputState::new(window, cx).placeholder("Find by name"));
                let step = cx.new(|cx| InputState::new(window, cx).default_value("Open the Checkout page"));
                cx.new(|_| Gallery { name, step })
            })
            .expect("a window");
        cx.run_until_parked();
        let image = cx.capture_screenshot(window.into()).expect("a picture");
        image.save(folder.join(format!("{name}.png"))).expect("the picture is written");
        let ground = image.get_pixel(image.width() - 4, image.height() / 2).0;
        let first = image.pixels().filter(|p| p.0 == ground).count();
        assert!(first > 1000 && first < (image.width() * image.height()) as usize, "{name} drew one flat colour");
    }
}
