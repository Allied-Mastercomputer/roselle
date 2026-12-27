//! The icons, drawn on a field of 24 by 24 with one line.

use std::borrow::Cow;

use gpui_kit::{AssetSource, Hsla, Pixels, SharedString, Styled, Svg, svg};

const FOLDER: &str = "allied/";
/// Ends the name of an icon that is struck through.
const OFF: &str = "-off";

macro_rules! icons {
    ($($name:ident: $body:literal;)+) => {
        #[derive(Debug, Clone, Copy, PartialEq, Eq)]
        pub enum Icon { $($name),+ }

        impl Icon {
            const ALL: &'static [Self] = &[$(Self::$name),+];

            const fn body(self) -> &'static str {
                match self { $(Self::$name => $body),+ }
            }

            const fn name(self) -> &'static str {
                match self { $(Self::$name => stringify!($name)),+ }
            }
        }
    };
}

icons! {
    Alert: r#"<path d="M12 4L2.500 20h19zM12 10v4M12 17h.01"/>"#;
    Camera: r#"<path d="M4 8h3l2-3h6l2 3h3v11H4zM12 10a3 3 0 110 6 3 3 0 010-6z"/>"#;
    Record: r#"<path d="M12 4a8 8 0 110 16 8 8 0 010-16zM12 9a3 3 0 110 6 3 3 0 010-6z"/>"#;
    Gear: r#"<path d="M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4"/>"#;
    Region: r#"<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/>"#;
    Check: r#"<path d="M5 12l5 5L20 7"/>"#;
    Close: r#"<path d="M6 6l12 12M18 6L6 18"/>"#;
    Grip: r#"<path d="M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01"/>"#;
    Screen: r#"<path d="M3 4h18v12H3zM8 20h8M12 16v4"/>"#;
    Window: r#"<path d="M3 5h18v14H3zM3 9h18"/>"#;
    Send: r#"<path d="M4 12l16-8-6 16-3-7z"/>"#;
    Cut: r#"<path d="M6 4a2 2 0 110 4 2 2 0 010-4zM6 16a2 2 0 110 4 2 2 0 010-4zM8 7l12 10M8 17L20 7"/>"#;
    Flag: r#"<path d="M5 21V4h13l-3 4 3 4H5"/>"#;
    Zoom: r#"<path d="M11 4a7 7 0 110 14 7 7 0 010-14zM21 21l-5-5M11 8v6M8 11h6"/>"#;
    Pen: r#"<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/>"#;
    Highlighter: r#"<path d="M9 14l-3 3v3h5l2-2M9 14l7-10 5 4-8 10z"/>"#;
    Erase: r#"<path d="M8 20h12M4 14l9-9 6 6-9 9H8z"/>"#;
    Crop: r#"<path d="M6 2v16h16M2 6h16v16"/>"#;
    Speed: r#"<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>"#;
    Pin: r#"<path d="M9 4h6l-1 6 4 4H6l4-4zM12 14v7"/>"#;
    Bin: r#"<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>"#;
    Pause: r#"<path d="M8 5v14M16 5v14"/>"#;
    Round: r#"<path d="M12 4a8 8 0 110 16 8 8 0 010-16z"/>"#;
    Square: r#"<path d="M5 5h14v14H5z"/>"#;
    Wide: r#"<path d="M3 7h18v10H3z"/>"#;
    Mirror: r#"<path d="M12 3v18M8 7l-5 5 5 5M16 7l5 5-5 5"/>"#;
    Resize: r#"<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>"#;
    Steps: r#"<path d="M4 6h2M4 12h2M4 18h2M10 6h10M10 12h10M10 18h10"/>"#;
    Library: r#"<path d="M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z"/>"#;
    Again: r#"<path d="M4 12a8 8 0 108-8 8 8 0 00-6 3M4 4v4h4"/>"#;
    Disk: r#"<path d="M4 6h16v12H4zM7 14h.01M10 14h.01"/>"#;
    Find: r#"<path d="M11 4a7 7 0 110 14 7 7 0 010-14zM21 21l-5-5"/>"#;
    Clock: r#"<path d="M12 4a8 8 0 110 16 8 8 0 010-16zM12 8v4l3 2"/>"#;
    VideoCamera: r#"<path d="M3 7h12v10H3zM15 11l6-3v8l-6-3z"/>"#;
    Info: r#"<path d="M12 3a9 9 0 110 18 9 9 0 010-18zM12 11v5M12 8h.01"/>"#;
    Fault: r#"<path d="M12 3a9 9 0 110 18 9 9 0 010-18zM12 8v5M12 16h.01"/>"#;
    Help: r#"<path d="M9 9a3 3 0 115 2.200c-1.200.8-2 1.400-2 2.800M12 18h.01"/>"#;
    Minus: r#"<path d="M5 12h14"/>"#;
    Chevron: r#"<path d="M6 9l6 6 6-6"/>"#;
    Save: r#"<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>"#;
    Copy: r#"<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>"#;
    Folder: r#"<path d="M3 6h6l2 2h10v11H3z"/>"#;
    Arrow: r#"<path d="M5 19L19 5M10 5h9v9"/>"#;
    Merge: r#"<path d="M3 5h8v14H3zM13 5h8v14h-8z"/>"#;
    Play: r#"<path d="M7 5l12 7-12 7z"/>"#;
    Stop: r#"<path d="M6 6h12v12H6z"/>"#;
    Undo: r#"<path d="M9 7L4 12l5 5M4 12h11a5 5 0 010 10h-2"/>"#;
    Redo: r#"<path d="M15 7l5 5-5 5M20 12H9a5 5 0 000 10h2"/>"#;
    Plus: r#"<path d="M12 5v14M5 12h14"/>"#;
    Click: r#"<path d="M9 9l10 4-4 2-2 4zM5 5l1.5 1.5M9 3v2M3 9h2"/>"#;
    Pointer: r#"<path d="M5 3l14 8-6 2-3 6z"/>"#;
    Microphone: r#"<path d="M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3"/>"#;
    Sound: r#"<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/>"#;
    Keys: r#"<path d="M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M8 14h8"/>"#;
    Webcam: r#"<path d="M12 4a6 6 0 110 12 6 6 0 010-12zM12 8a2 2 0 110 4 2 2 0 010-4zM7 20h10"/>"#;
    Line: r#"<path d="M5 19L19 5"/>"#;
    Frame: r#"<path d="M4 6h16v12H4z"/>"#;
    Text: r#"<path d="M5 6V4h14v2M12 4v16M9 20h6"/>"#;
    Blur: r#"<path d="M12 3c3.500 4.200 6 7.300 6 10.500a6 6 0 01-12 0C6 10.300 8.500 7.200 12 3zM9 14a3 3 0 003 3"/>"#;
}

impl Icon {
    /// The icon in one colour, `side` wide and high.
    pub fn draw(self, side: Pixels, color: Hsla) -> Svg {
        svg().path(SharedString::from(format!("{FOLDER}{}", self.name()))).size(side).flex_none().text_color(color)
    }

    /// The same, struck through: what it stands for is off.
    pub fn draw_off(self, side: Pixels, color: Hsla) -> Svg {
        let path = SharedString::from(format!("{FOLDER}{}{OFF}", self.name()));
        svg().path(path).size(side).flex_none().text_color(color)
    }

    /// The picture as a file. The stroke through it stands in a gap of its own, so it reads on any icon.
    fn file(self, off: bool) -> String {
        let head = r#"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black""#;
        let line = r#" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">"#;
        let body = self.body();
        if off {
            let gap = r#"<mask id="gap" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><path d="M0 0h24v24H0z" fill="white" stroke="none"/><path d="M4 4l16 16" stroke="black" stroke-width="6"/></mask>"#;
            format!(r#"{head}{line}{gap}<g mask="url(#gap)">{body}</g><path d="M4 4l16 16"/></svg>"#)
        } else {
            format!("{head}{line}{body}</svg>")
        }
    }
}

/// Gives GPUI the icons of this package, and those of the component library for everything else.
pub struct Assets;

impl AssetSource for Assets {
    fn load(&self, path: &str) -> gpui_kit::Result<Option<Cow<'static, [u8]>>> {
        let Some(name) = path.strip_prefix(FOLDER) else { return gpui_kit::assets::Assets.load(path) };
        let (name, off) = name.strip_suffix(OFF).map_or((name, false), |name| (name, true));
        Ok(Icon::ALL.iter().find(|icon| icon.name() == name).map(|icon| Cow::Owned(icon.file(off).into_bytes())))
    }

    fn list(&self, path: &str) -> gpui_kit::Result<Vec<SharedString>> {
        gpui_kit::assets::Assets.list(path)
    }
}
