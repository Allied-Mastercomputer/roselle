//! Draws every component in both grounds without a screen, checks that nothing is missing, and leaves the pictures in
//! `pictures` to be looked at.
#![cfg(target_os = "linux")]
#![allow(clippy::too_many_lines, reason = "one line per component")]

use std::path::Path;
use std::sync::Arc;

use allied_gpui::{
    ActionRing, ActionTile, Around, Assets, Badge, BadgeTone, Banner, Button, ButtonSize, CameraBubble, CameraShape,
    CameraSize, Card, Checkbox, ChoiceTile, CountBadge, Countdown, EdgeTab, EmptyState, Field, FileTab, FileTabTone,
    FileTabs, FloatingCard, Guide, Icon, KeyPress, KeySize, LayerRow, LayoutOption, LayoutPicker, Look, Loupe,
    MarkHandles, MediaPlaceholder, MediaTile, Menu, MenuItem, MenuSeparator, MenuTitle, Note, NoteTone, NumberField,
    OptionList, OptionRow, OrderList, PanelSide, PlacePicker, Progress, ProgressTone, Question, Radio, RingAction,
    RingEdge, Ruler, SampleWords, ScreenNote, Segmented, Select, SelectionFrame, SheetClear, SheetGrid, ShortcutList,
    ShortcutRow, SizePicker, Skeleton, Slider, SliderRow, StepRow, Styling, Swatches, Switch, Tabs, ThemeSample,
    Timeline, TimelineBlock, TimelineGuide, TimelineMark, TimelineRow, TimelineRuler, TimelineWave, TitleBar, Tone,
    ToolButton, Toolbar, ToolbarGrip, ToolbarNote, ToolbarRule, ToolbarSeparator, ToolbarStatus, ToolbarTime,
    TrimStrip, WindowBar, WindowFrame, WindowNav, WindowPanel, WindowPlace, WindowStage,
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
    div().w_full().h(px(96.0)).rounded_t(corner).bg(rgb(0x00ee_f0ec)).into_any_element()
}

/// The same as low as the row it stands in.
fn frames(corner: Pixels) -> AnyElement {
    div().size_full().rounded(corner).bg(rgb(0x00ee_f0ec)).into_any_element()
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
                    Button::new("file", "File").tone(Tone::Ghost).opens().into_any_element(),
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
                div().w(look.part.popover_width).child(
                    Card::new("On the shelf")
                        .large()
                        .aside(Badge::new("Paused until 15:20").tone(BadgeTone::Warning).small())
                        .detail("It is away, and your own pointer is back")
                        .action(Button::new("hello", "Say hello").tone(Tone::Secondary))
                        .action(Button::new("on", "Go on").tone(Tone::Accent)),
                ),
            )
            .child(Tabs::new(
                "parts",
                ["General", "Look", "Recording", "Camera and keys", "Shortcuts"],
                3,
                |_, _, _| {},
            ))
            .child(
                FileTabs::new(
                    "files",
                    [
                        FileTab::new("Error on ordering.png", Icon::Image).changed(true),
                        FileTab::new("Checkout page after the third try.png", Icon::Image).changed(true),
                        FileTab::new("Checkout on a phone", Icon::Video).note("43 %", FileTabTone::Neutral),
                        FileTab::new("Menu", Icon::Video).note("Done", FileTabTone::Success),
                        FileTab::new("Prices", Icon::Video).note("Failed", FileTabTone::Danger),
                    ],
                    0,
                    |_, _, _| {},
                )
                .on_close(|_, _, _| {})
                .crowd(Button::new("all", "5").tone(Tone::Ghost).size(ButtonSize::Small))
                .end(
                    Button::new("new", "New picture").icon(Icon::Camera).tone(Tone::Secondary).size(ButtonSize::Small),
                ),
            )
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
                    div().w(look.part.field_width).child(Field::new(&self.name, "Name").small()).into_any_element(),
                    Checkbox::new("machine", "Add details", true, |_, _, _| {}).into_any_element(),
                ],
            ))
            .child(row(
                cx,
                vec![
                    Segmented::icons(
                        "align",
                        [(Icon::TextAlignStart, "Left"), (Icon::TextAlignEnd, "Right")],
                        0,
                        |_, _, _| {},
                    )
                    .into_any_element(),
                    NumberField::new("size", "Size of the text", 18.0, (6.0, 200.0), |_, _, _| {})
                        .presets([12.0, 18.0, 24.0])
                        .into_any_element(),
                    div()
                        .w(look.part.column_narrow)
                        .child(
                            NumberField::new("x", "From the left", 378.0, (0.0, 9999.0), |_, _, _| {})
                                .unit("X")
                                .plain(),
                        )
                        .into_any_element(),
                    div().w(look.part.column_narrow).child(Slider::new("near", 0.4, |_, _, _| {})).into_any_element(),
                    Radio::new("one", true, |_, _| {}).into_any_element(),
                    Radio::new("two", false, |_, _| {}).into_any_element(),
                    Radio::new("off", false, |_, _| {}).disabled(true).into_any_element(),
                    Button::new("folder", "Folder").tone(Tone::Secondary).size(ButtonSize::Large).into_any_element(),
                    Button::new("copy", "Copy the video").tone(Tone::Accent).size(ButtonSize::Large).into_any_element(),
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
                OptionRow::new("Videos", Button::new("other", "Change").tone(Tone::Secondary).size(ButtonSize::Small))
                    .icon(Icon::Folder)
                    .path("C:\\Users\\Lan\\Videos\\Recordings"),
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
            .child(TrimStrip::new("trim", picture, 144, (30, 110), |_, _, _| {}).marks([30, 72, 110]))
            .child(Progress(0.95, ProgressTone::Success))
            .child(Progress(0.66, ProgressTone::Accent))
            .child(Progress(0.98, ProgressTone::Danger))
            .child(Note::new("From its corner it does not chase, swat or roll"))
            .child(
                Note::new("Nothing plays now: that is switched off")
                    .action(Button::new("play", "Switch it on").tone(Tone::Secondary).size(ButtonSize::Small)),
            )
            .child(row(
                cx,
                vec![
                    div()
                        .w(look.part.field_narrow)
                        .child(SliderRow::new("size", "Size", "1.0 ×", 0.2, |_, _, _| {}))
                        .into_any_element(),
                    NumberField::new("break", "Minutes", 60.0, (10.0, 240.0), |_, _, _| {})
                        .unit("min")
                        .into_any_element(),
                    NumberField::new("long", "Minutes", 240.0, (10.0, 240.0), |_, _, _| {})
                        .unit("min")
                        .into_any_element(),
                    Select::new("hour", ["0:00", "1:00"], 0, |_, _, _| {}).small().into_any_element(),
                    Note::new("Small").small().into_any_element(),
                ],
            ))
            .child(
                Note::new("Over 20 MB; it will be refused")
                    .tone(NoteTone::Warning)
                    .action(Button::new("smaller", "Make it smaller").tone(Tone::Secondary).size(ButtonSize::Small)),
            )
            .child(StepRow::new(1, &self.step, "What was done", "Remove").selected(true).on_remove(|_, _| {}))
            .child(
                div()
                    .flex()
                    .gap(d.section_gap)
                    .child(
                        div().w(look.part.field_narrow).child(
                            MediaTile::new("one", picture, "Empty cart", |_, _| {})
                                .pale(true)
                                .tag("PNG")
                                .detail("Today, 11:15"),
                        ),
                    )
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
            .child(EmptyState::new("Nothing matches", "Try another name"));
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
                    .child(WindowNav::new(
                        [
                            WindowPlace::new("Hotkeys").icon(Icon::Keys).heading("Work"),
                            WindowPlace::new("Files").icon(Icon::Folder),
                            WindowPlace::new("General").icon(Icon::Settings2).at_end(),
                        ],
                        0,
                        |_, _, _| {},
                    ))
                    .child(body),
            )
            .child(WindowBar::bottom().child("2 selected").end(Button::new("copy", "Copy").icon(Icon::Copy)))
    }
}

/// What a recorder is made of: its choices, what stands on the screen, and the editor.
struct Recorder;

impl Render for Recorder {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let look = Look::of(cx);
        let (d, part) = (&look.density, &look.part);
        let column = || div().flex().flex_col().gap(d.section_gap);
        let choices = column()
            .w(part.window_dialog_width)
            .flex_none()
            .child(
                div()
                    .flex()
                    .gap(d.row_gap)
                    .child(ChoiceTile::new("screen", Icon::Screen, "Screen", "2 connected", |_, _| {}).selected(true))
                    .child(ChoiceTile::new("window", Icon::Window, "Window", "6 open", |_, _| {}))
                    .child(ChoiceTile::new("region", Icon::Region, "Region", "Drag a box", |_, _| {})),
            )
            .child(row(
                cx,
                vec![
                    Checkbox::new("keys", "Keys", true, |_, _, _| {}).into_any_element(),
                    Checkbox::new("clicks", "Clicks", false, |_, _, _| {}).into_any_element(),
                    Segmented::new("count", ["None", "3 s", "5 s"], 1, |_, _, _| {}).into_any_element(),
                ],
            ))
            .child(
                div()
                    .flex()
                    .gap(d.row_gap)
                    .child(
                        ChoiceTile::new("quick", Icon::Send, "Quick", "Done at Stop", |_, _| {})
                            .in_a_row()
                            .selected(true),
                    )
                    .child(ChoiceTile::new("edit", Icon::Cut, "Edit first", "Trim and zoom", |_, _| {}).in_a_row()),
            )
            .child(
                div().flex().child(
                    Button::new("start", "Start recording")
                        .icon(Icon::Record)
                        .tone(Tone::Danger)
                        .size(ButtonSize::ExtraLarge)
                        .wide(),
                ),
            )
            .child(div().w(part.popover_width).child(PlacePicker::new("place", 6, |_, _, _| {})));
        let on_screen = column()
            .items_start()
            .child(row(
                cx,
                vec![
                    CameraBubble::new(CameraShape::Round, CameraSize::Default).picture(picture).into_any_element(),
                    CameraBubble::default().state(Icon::Clock, "Starting the camera").into_any_element(),
                    CameraBubble::new(CameraShape::Round, CameraSize::Default)
                        .trouble(
                            Icon::VideoCamera,
                            "Another app has it",
                            Some(
                                Button::new("again", "Try again")
                                    .tone(Tone::Secondary)
                                    .size(ButtonSize::Small)
                                    .into_any_element(),
                            ),
                        )
                        .into_any_element(),
                ],
            ))
            .child(row(
                cx,
                vec![
                    CameraBubble::new(CameraShape::Square, CameraSize::Small).picture(picture).into_any_element(),
                    CameraBubble::new(CameraShape::Wide, CameraSize::Small)
                        .picture(picture)
                        .state(Icon::Pause, "Paused")
                        .into_any_element(),
                ],
            ))
            .child(row(
                cx,
                vec![
                    KeyPress::keys(["Ctrl", "Shift", "S"]).into_any_element(),
                    KeyPress::keys(["Tab"]).count(3).size(KeySize::Small).into_any_element(),
                    KeyPress::typed("xin chào").into_any_element(),
                    KeyPress::keys(["Alt", "F4"]).scale(0.7).into_any_element(),
                    KeyPress::keys(["Ctrl", "Click"]).size(KeySize::Large).into_any_element(),
                ],
            ))
            .child(
                ScreenNote::new("Microphone lost").mark(Icon::Microphone, NoteTone::Danger).detail("Still recording"),
            )
            .child(
                Toolbar::new()
                    .child(Button::new("stop", "Stop 0:42").icon(Icon::Stop).tone(Tone::Danger).size(ButtonSize::Large))
                    .child(ToolButton::new("pause", Icon::Pause, "Pause", |_, _| {}))
                    .child(ToolbarSeparator)
                    .child(ToolButton::new("mic", Icon::Microphone, "Microphone", |_, _| {}).switch(true))
                    .child(ToolButton::new("cam", Icon::VideoCamera, "Camera", |_, _| {}).switch(false))
                    .child(ToolButton::new("pen", Icon::Pen, "Draw", |_, _| {}).pressed(true))
                    .child(ToolButton::new("flag", Icon::Flag, "Mark this moment", |_, _| {}))
                    .child(ToolbarGrip::new(|_, _, _| {})),
            );
        let news = [
            (NoteTone::Success, "Exported", "Press Ctrl + V to send it"),
            (NoteTone::Info, "Still recording", "Press the keys again to stop"),
            (NoteTone::Warning, "The disk is nearly full", "About 2 minutes are left"),
            (NoteTone::Danger, "The export stopped", "The recording is safe"),
        ];
        let levels = (0_u8..96).map(|i| (f32::from(i) * 0.9).sin().abs());
        let timeline = Timeline::new(0.36)
            .child(TimelineRuler::new(
                "times",
                0.36,
                0.01,
                [(0.0, "0:00"), (0.2, "0:30"), (0.4, "1:00"), (0.6, "1:30"), (0.8, "2:00")],
                |_, _, _| {},
            ))
            .over([
                TimelineMark::new("m", "Error shows", 0.7, |_, _| {}).selected(true).into_any_element(),
                TimelineMark::new("n", "Three marks", 0.62, |_, _| {}).count(3).into_any_element(),
                TimelineMark::new("o", "Page opens", 0.4, |_, _| {}).into_any_element(),
                TimelineGuide::new(0.4, "0:58.00").caught(true).into_any_element(),
            ])
            .child(
                TimelineRow::new(Icon::Screen, "Screen")
                    .tall()
                    .child(
                        TimelineBlock::new("a", "First part", (0.0, 0.66), |_, _| {})
                            .media(frames)
                            .selected(true)
                            .fixed()
                            .on_move(0.01, |_, _, _| {}),
                    )
                    .child(TimelineBlock::new("b", "Second part", (0.67, 1.0), |_, _| {}).media(frames)),
            )
            .child(
                TimelineRow::new(Icon::Zoom, "Zoom").child(
                    TimelineBlock::new("z", "2×", (0.14, 0.4), |_, _| {})
                        .tone(NoteTone::Info)
                        .icon(Icon::ZoomIn)
                        .detail("36 s")
                        .on_move(0.01, |_, _, _| {}),
                ),
            )
            .child(
                TimelineRow::new(Icon::VideoCamera, "Camera")
                    .child(TimelineBlock::new("c", "Lower left", (0.0, 0.5), |_, _| {}).tone(NoteTone::Success)),
            )
            .child(TimelineRow::new(Icon::Microphone, "Microphone").child(TimelineWave::new(levels)));
        let tile = |id: &'static str, badge: Badge| {
            div()
                .w(part.field_narrow)
                .child(MediaTile::new(id, picture, "Slow page", |_, _| {}).badge(badge).tag("0:48"))
        };
        column()
            .size_full()
            .bg(look.color.surface_ground)
            .p(d.section_gap)
            .child(div().flex().gap(d.region_gap).child(choices).child(on_screen))
            .child(div().flex().gap(d.row_gap).children(
                news.map(|(tone, title, detail)| {
                    FloatingCard::new(title, detail).tone(tone).on_close("Close", |_, _| {})
                }),
            ))
            .child(timeline)
            .child(
                TrimStrip::new("trim", picture, 144, (12, 130), |_, _, _| {})
                    .marks([58, 101])
                    .guide(130, "2:10.00", true),
            )
            .child(
                div()
                    .flex()
                    .gap(d.section_gap)
                    .child(tile("one", Badge::new("Not exported").tone(BadgeTone::Info)))
                    .child(tile("two", Badge::new("Rescued").tone(BadgeTone::Warning)))
                    .child(div().w(part.field_narrow).child(MediaTile::new(
                        "three",
                        |_| MediaPlaceholder::new(Icon::Window).into_any_element(),
                        "Orders of December, Sample Store 2026-12-31 14-05-37",
                        |_, _| {},
                    )))
                    .child(
                        Button::new("copy", "Copy the video")
                            .icon(Icon::Copy)
                            .tone(Tone::Accent)
                            .size(ButtonSize::Large),
                    ),
            )
    }
}

/// What stands over a window or beside its picture.
struct Asking;

impl Render for Asking {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let look = Look::of(cx);
        let gap = look.density.section_gap;
        let menu = Menu::new()
            .child(MenuTitle("Microphone".into()))
            .child(MenuItem::new("usb", "USB headset", |_, _| {}).icon(Icon::Microphone).checked(true))
            .child(MenuItem::new("built-in", "Built-in", |_, _| {}).icon(Icon::Microphone).detail("Short gap"))
            .child(MenuSeparator)
            .child(MenuItem::new("copy", "Copy", |_, _| {}).icon(Icon::Copy).keys(["Ctrl", "C"]))
            .child(MenuItem::new("hide", "Turn it off", |_, _| {}).icon(Icon::Eye).off(true))
            .child(MenuItem::new("edit", "Edit", |_, _| {}).icon(Icon::Cut).detail("Recorded as Quick").disabled())
            .child(MenuItem::new("bin", "Throw away", |_, _| {}).icon(Icon::Bin).danger());
        let question = Question::new(Icon::Bin, "Throw this recording away?", "The 42 seconds cannot be brought back.")
            .tone(NoteTone::Danger)
            .answer(Button::new("keep", "Keep recording").tone(Tone::Secondary))
            .answer(Button::new("throw", "Throw away").tone(Tone::Danger));
        let place = |x: f32, y: f32, w: f32, h: f32| Bounds { origin: point(px(x), px(y)), size: size(px(w), px(h)) };
        let marks = div()
            .relative()
            .w(look.part.camera_large)
            .h(look.part.camera_default)
            .child(SheetClear)
            .child(SheetGrid::new(px(20.0)))
            .child(MarkHandles::sides("box", place(24.0, 24.0, 120.0, 64.0), |_, _, _| {}).turning().turned(8.0))
            .child(
                MarkHandles::corners("words", place(184.0, 32.0, 104.0, 40.0), |_, _, _| {})
                    .guides([Guide::Level(px(52.0))]),
            )
            .child(
                MarkHandles::ends("arrow", point(px(40.0), px(176.0)), point(px(160.0), px(120.0)), |_, _, _| {})
                    .bending(point(px(90.0), px(132.0))),
            );
        let sizes = Toolbar::new()
            .child(ToolbarNote::new("Arrow"))
            .child(SizePicker::lines("line", [2.0, 4.0, 7.0, 11.0].map(px), 1, |_, _, _| {}))
            .child(ToolbarSeparator)
            .child(SizePicker::words("words", 4, 2, |_, _, _| {}));
        let stage = WindowStage::new(marks).tools(sizes);
        let side = WindowPanel::new(PanelSide::End)
            .child(SliderRow::new("volume", "Brightness", "80", 0.8, |_, _, _| {}).automatic(Checkbox::new(
                "auto",
                "Automatic",
                true,
                |_, _, _| {},
            )))
            .child(LayoutPicker::new(
                "layout",
                [
                    ("Side by side", vec![[0.06, 0.25, 0.28, 0.5], [0.36, 0.25, 0.28, 0.5], [0.66, 0.25, 0.28, 0.5]]),
                    ("One large", vec![[0.06, 0.1, 0.56, 0.8], [0.65, 0.1, 0.29, 0.38], [0.65, 0.52, 0.29, 0.38]]),
                ]
                .map(|(label, cells)| LayoutOption { label: label.into(), cells }),
                1,
                |_, _, _| {},
            ))
            .child(Ruler::level(px(256.0), px(24.0), 0.5).reach(100.0, 260.0))
            .child(
                LayerRow::new("words", Icon::Type, "Button out of its card", |_, _| {})
                    .selected(true)
                    .shown(true, "Show", |_, _| {})
                    .locked(false, "Hold fast", |_, _| {}),
            )
            .child(LayerRow::new("one", Icon::Images, "Picture 1", |_, _| {}).shown(false, "Show", |_, _| {}).locked(
                true,
                "Hold fast",
                |_, _| {},
            ))
            .child(SliderRow::new("silent", "System sound", "0 %", 0.0, |_, _, _| {}));
        WindowFrame::new()
            .child(TitleBar::new("Edit", |_, _| {}))
            .child(div().flex().flex_1().min_h_0().child(stage).child(side))
            .child(WindowPanel::new(PanelSide::Bottom).child(
                div().flex().items_start().gap(gap).child(menu).child(question).child(Loupe::new(cover, "884, 330")),
            ))
    }
}

/// Places that hold nothing yet, or wait for it.
struct Waiting;

impl Render for Waiting {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let look = Look::of(cx);
        let d = &look.density;
        let tile = |id: &'static str, busy: bool, name: &'static str| {
            let media = move |_| MediaPlaceholder::new(Icon::Window).busy(busy).into_any_element();
            div().w(look.part.field_narrow).child(MediaTile::new(id, media, name, |_, _| {}))
        };
        WindowFrame::new()
            .child(
                Banner::new("The camera is kept from this app", NoteTone::Warning)
                    .action(Button::new("open", "Open the settings").tone(Tone::Secondary).size(ButtonSize::Small)),
            )
            .child(
                div()
                    .flex()
                    .flex_col()
                    .gap(d.section_gap)
                    .p(d.card_padding)
                    .child(
                        EmptyState::new("Drop a picture here", "Or press Ctrl V to paste one")
                            .action(Button::new("file", "Open a picture").icon(Icon::Folder).tone(Tone::Accent))
                            .action(Button::new("sheet", "New sheet").tone(Tone::Secondary))
                            .action(Button::new("take", "Take a picture").icon(Icon::Camera).tone(Tone::Secondary)),
                    )
                    .child(EmptyState::new("Nothing matches", "Try another name"))
                    .child(div().flex().gap(d.row_gap).child(tile("there", false, "Minimised")).child(tile(
                        "coming",
                        true,
                        "On its way",
                    )))
                    .child(div().h(d.control_lg).child(Skeleton::new())),
            )
    }
}

/// Draws a view on both grounds and leaves the pictures.
fn draw<V: Render>(
    size: gpui_kit::Size<Pixels>,
    suffix: &str,
    view: impl Fn(&mut Window, &mut App) -> Entity<V> + Copy + 'static,
) {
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
        let window = cx.open_window(size, view).expect("a window");
        cx.run_until_parked();
        let image = cx.capture_screenshot(window.into()).expect("a picture");
        image.save(folder.join(format!("{name}{suffix}.png"))).expect("the picture is written");
        let ground = image.get_pixel(image.width() - 4, image.height() / 2).0;
        let first = image.pixels().filter(|p| p.0 == ground).count();
        assert!(first > 1000 && first < (image.width() * image.height()) as usize, "{name} drew one flat colour");
    }
}

#[test]
fn every_component_draws_on_both_grounds() {
    draw(size(px(1100.0), px(1400.0)), "", |window, cx| {
        let name = cx.new(|cx| InputState::new(window, cx).placeholder("Find by name"));
        let step = cx.new(|cx| InputState::new(window, cx).default_value("Open the Checkout page"));
        cx.new(|_| Gallery { name, step })
    });
}

#[test]
fn what_a_recorder_is_made_of_draws_on_both_grounds() {
    draw(size(px(1240.0), px(1160.0)), "-recorder", |_, cx| cx.new(|_| Recorder));
}
#[test]
fn what_stands_over_a_window_draws_on_both_grounds() {
    draw(size(px(1000.0), px(760.0)), "-asking", |_, cx| cx.new(|_| Asking));
}

/// What is at hand while the app has no window.
struct AtHand;

impl Render for AtHand {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let look = Look::of(cx);
        let (c, d) = (&look.color, &look.density);
        let ring = |id: &'static str, pointed: Option<usize>| {
            ActionRing::new(
                id,
                "Open",
                Icon::Images.draw(d.icon_xl, c.text_primary),
                pointed,
                |_, _, _| {},
                |_, _, _| {},
            )
            .action(RingAction::new(Icon::Camera, "Take a picture").detail("Drag a box").media(picture))
            .action(
                RingAction::new(Icon::Record, "Record video").detail("Screen 1, with sound").danger().media(picture),
            )
            .action(RingAction::new(Icon::Microphone, "Mute"))
            .action(RingAction::new(Icon::Cut, "Edit a video").media(picture))
            .action(RingAction::new(Icon::Images, "Library").disabled(true))
        };
        let stage =
            || div().relative().flex_1().h(px(320.0)).overflow_hidden().bg(c.surface_sunken).flex().items_center();
        let tab = |id, edge| EdgeTab::new(id, edge, Icon::Images.draw(d.icon, c.text_primary));
        let tools = Toolbar::new()
            .upright()
            .child(ToolbarGrip::new(|_, _, _| {}).upright())
            .child(ToolbarTime { live: true, value: "0:42".into() })
            .child(Button::new("stop", "Stop").icon_only(Icon::Stop).tone(Tone::Danger).size(ButtonSize::Large))
            .child(ToolButton::new("pause", Icon::Pause, "Pause", |_, _| {}))
            .child(ToolbarRule)
            .child(ToolButton::new("mic", Icon::Microphone, "Microphone", |_, _| {}).switch(true));
        let list = OrderList::new(
            "order",
            [(Icon::Camera, "Take a picture"), (Icon::Record, "Record video"), (Icon::Images, "Library")],
            Some(1),
            |_, _, _| {},
            |_, _, _| {},
        )
        .numbered()
        .on_remove("Take out", |_, _, _| {});
        div()
            .size_full()
            .bg(c.surface_ground)
            .p(d.region_gap)
            .flex()
            .flex_col()
            .gap(d.region_gap)
            .child(
                div()
                    .flex()
                    .gap(d.region_gap)
                    .child(stage().justify_center().child(ring("whole", Some(1))))
                    .child(stage().justify_center().child(ring("rest", None).hint("Flick, or press 1 to 5")))
                    .child(stage().child(ring("left", Some(0)).edge(RingEdge::Left)))
                    .child(stage().justify_end().child(ring("right", Some(3)).edge(RingEdge::Right))),
            )
            .child(
                div()
                    .flex()
                    .items_start()
                    .gap(d.region_gap)
                    .child(tab("a", RingEdge::Left))
                    .child(tab("b", RingEdge::Right))
                    .child(tab("c", RingEdge::Top))
                    .child(tab("d", RingEdge::Bottom))
                    .child(tools)
                    .child(div().w(look.part.popover_width).child(list)),
            )
    }
}

#[test]
fn what_waits_draws_on_both_grounds() {
    draw(size(px(720.0), px(640.0)), "-waiting", |_, cx| cx.new(|_| Waiting));
}

#[test]
fn what_is_at_hand_draws_on_both_grounds() {
    draw(size(px(1360.0), px(680.0)), "-hand", |_, cx| cx.new(|_| AtHand));
}

/// Parts of the screen with their bars around them, and every theme by its own colours.
struct Placed;

impl Render for Placed {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let look = Look::of(cx);
        let screen = |part: Bounds<Pixels>| {
            let tool = |id: &'static str, icon, label: &'static str| ToolButton::new(id, icon, label, |_, _| {});
            let kit = Toolbar::new()
                .upright()
                .child(tool("choose", Icon::MousePointer2, "Choose").pressed(true))
                .child(ToolbarRule)
                .child(tool("box", Icon::Square, "Box").keys(["B"]))
                .child(tool("arrow", Icon::MoveUpRight, "Arrow").keys(["A"]))
                .child(tool("text", Icon::Type, "Text").keys(["T"]));
            let ends = Toolbar::new()
                .child(Button::new("copy", "Copy").icon(Icon::Copy).size(ButtonSize::Large).tone(Tone::Accent))
                .child(Button::new("save", "Save").icon(Icon::Download).size(ButtonSize::Large).tone(Tone::Secondary));
            let words = format!("{:.0} × {:.0}", f32::from(part.size.width), f32::from(part.size.height));
            div()
                .relative()
                .w(px(480.0))
                .h(px(340.0))
                .overflow_hidden()
                .bg(look.color.surface_sunken)
                .child(SelectionFrame::new(part).handles(true))
                .child(Around::new(part).beside(kit).below(ends).above(ScreenNote::new(words)))
        };
        let part = |x: f32, y: f32, w: f32, h: f32| Bounds { origin: point(px(x), px(y)), size: size(px(w), px(h)) };
        let themes = am_tokens::window::THEMES.iter().map(|theme| {
            let words = SampleWords {
                title: "Record".into(),
                detail: "HD webcam".into(),
                on: "On".into(),
                live: "0:42".into(),
            };
            let small = ThemeSample::new(theme, Shade::Light, words.clone(), look.radius.card).small();
            let large = ThemeSample::new(theme, Shade::Dark, words, look.radius.card);
            div()
                .flex()
                .flex_col()
                .gap(px(8.0))
                .child(div().w(px(180.0)).h(px(112.0)).child(large))
                .child(div().w(px(148.0)).h(px(92.0)).child(small))
        });
        WindowFrame::new().child(
            div()
                .flex()
                .flex_wrap()
                .gap(px(16.0))
                .p(px(16.0))
                .child(screen(part(100.0, 60.0, 240.0, 180.0)))
                .child(screen(part(380.0, 40.0, 100.0, 140.0)))
                .child(screen(part(0.0, 290.0, 50.0, 50.0)))
                .child(screen(part(0.0, 0.0, 480.0, 340.0)))
                .children(themes),
        )
    }
}

#[test]
fn bars_stand_around_a_part_wherever_there_is_room() {
    draw(size(px(1010.0), px(990.0)), "-placed", |_, cx| cx.new(|_| Placed));
}
