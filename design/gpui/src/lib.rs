//! The components of the Allied Design System for a desktop app drawn with GPUI. Each has the name, the parts and the
//! states of its card in the design system, and takes every value from the [`Look`] in use; a screen puts components
//! together and has no colour or size of its own.
//!
//! An app calls [`init`] once, gives GPUI the icons with [`Assets`], and sets the theme with [`Look::set`].

mod around;
mod button;
mod card;
mod choice;
mod count;
mod edge;
mod field;
mod hint;
mod icon;
mod layout;
mod look;
mod mark;
mod media;
mod menu;
mod notice;
mod number;
mod onscreen;
mod order;
mod pick;
mod ring;
mod row;
mod sample;
mod sheet;
mod shortcut;
mod slide;
mod step;
mod tabs;
mod timeline;
mod toast;
mod toolbar;
mod trim;
mod window;
mod write;

use std::borrow::Cow;
use std::rc::Rc;

use gpui_kit::{App, Window};

pub use around::Around;
pub use button::{ActionTile, Button, ButtonSize, Tone};
pub use card::Card;
pub use choice::{Checkbox, Radio, Segmented, Select, Swatches, Switch};
pub use count::{CountBadge, Countdown};
pub use edge::EdgeTab;
pub use field::Field;
pub use hint::{Hint, HintSide};
pub use icon::{Assets, Icon};
pub use layout::{LayoutOption, LayoutPicker};
pub use look::{Look, Styling, shadows};
pub use mark::{Grab, Guide, MarkHandles, SizePicker};
pub use media::{Loupe, MediaPlaceholder, MediaTile, SelectionFrame, Skeleton};
pub use menu::{Menu, MenuItem, MenuSeparator, MenuTitle, Question};
pub use notice::{
    Badge, BadgeTone, Banner, EmptyState, FloatingCard, Note, NoteTone, Progress, ProgressTone, ScreenNote,
};
pub use number::NumberField;
pub use onscreen::{CameraBubble, CameraShape, CameraSize, KeyPress, KeySize};
pub use order::OrderList;
pub use pick::{ChoiceTile, PlacePicker};
pub use ring::{ActionRing, RingAction, RingEdge, RingKey};
pub use row::{OptionList, OptionRow};
pub use sample::{SampleWords, ThemeSample};
pub use sheet::{LayerRow, Ruler, SheetClear, SheetGrid};
pub use shortcut::{Kbd, ShortcutList, ShortcutRow};
pub use slide::{Slider, SliderRow};
pub use step::StepRow;
pub use tabs::{FileTab, FileTabMenu, FileTabTone, FileTabs, Tabs};
pub use timeline::{
    Timeline, TimelineBlock, TimelineGrip, TimelineGuide, TimelineMark, TimelineMove, TimelineRow, TimelineRuler,
    TimelineSeek, TimelineWave,
};
pub use toast::Toast;
pub use toolbar::{
    ToolButton, Toolbar, ToolbarGrip, ToolbarNote, ToolbarRule, ToolbarSeparator, ToolbarStatus, ToolbarTime,
};
pub use trim::{TrimMove, TrimStrip};
pub use window::{PanelSide, TitleBar, WindowBar, WindowFrame, WindowNav, WindowPanel, WindowPlace, WindowStage};
pub use write::WordsField;

/// What a press does.
pub type Act = Rc<dyn Fn(&mut Window, &mut App)>;
/// What a new value does.
pub type Change<T> = Rc<dyn Fn(&T, &mut Window, &mut App)>;

/// Prepares the components: the library below them, the two typefaces, and the look an app starts with.
pub fn init(cx: &mut App) -> gpui_kit::Result<()> {
    gpui_kit::init(cx);
    cx.text_system().add_fonts(vec![
        Cow::Borrowed(include_bytes!("../fonts/Geist-Regular.ttf").as_slice()),
        Cow::Borrowed(include_bytes!("../fonts/Geist-Medium.ttf").as_slice()),
        Cow::Borrowed(include_bytes!("../fonts/Geist-SemiBold.ttf").as_slice()),
        Cow::Borrowed(include_bytes!("../fonts/GeistMono-Regular.ttf").as_slice()),
    ])?;
    Look::set(Look::default(), cx);
    Ok(())
}

/// The name a test finds a control by: the words a person sees, and whether it can be pressed.
fn found_by(name: &str, disabled: bool) -> String {
    format!("{name}{}", if disabled { " (disabled)" } else { "" })
}
