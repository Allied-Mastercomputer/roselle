//! The icons, drawn on a field of 24 by 24 with one line.

use std::borrow::Cow;

use gpui_kit::{AssetSource, Hsla, Pixels, SharedString, Styled, Svg, svg};

const FOLDER: &str = "allied/";
/// Ends the name of an icon that is struck through, and of one that is solid.
const OFF: &str = "-off";
const SOLID: &str = "-solid";

macro_rules! icons {
    ($($variant:ident: $name:literal, $line:literal, $solid:literal;)+) => {
        /// The icons of the design system, the same on every platform; each is named by what it shows.
        #[derive(Debug, Clone, Copy, PartialEq, Eq)]
        pub enum Icon { $($variant),+ }

        impl Icon {
            const ALL: &'static [Self] = &[$(Self::$variant),+];

            const fn name(self) -> &'static str {
                match self { $(Self::$variant => $name),+ }
            }

            /// What the line is drawn with.
            const fn line(self) -> &'static str {
                match self { $(Self::$variant => $line),+ }
            }

            /// The outline of the solid drawing; empty for an icon that has none.
            const fn solid(self) -> &'static str {
                match self { $(Self::$variant => $solid),+ }
            }
        }
    };
}

include!("icon_drawings.rs");

/// How an icon is drawn.
#[derive(Clone, Copy)]
enum Style {
    Line,
    Solid,
    Off,
}

impl Icon {
    fn styled(self, end: &str, side: Pixels, color: Hsla) -> Svg {
        svg().path(SharedString::from(format!("{FOLDER}{}{end}", self.name()))).size(side).flex_none().text_color(color)
    }

    /// The icon in one colour, `side` wide and high.
    pub fn draw(self, side: Pixels, color: Hsla) -> Svg {
        self.styled("", side, color)
    }

    /// The same, solid: the place or the choice that is on. An icon without a solid drawing keeps its line.
    pub fn draw_solid(self, side: Pixels, color: Hsla) -> Svg {
        self.styled(if self.solid().is_empty() { "" } else { SOLID }, side, color)
    }

    /// The same, struck through: what it stands for is off.
    pub fn draw_off(self, side: Pixels, color: Hsla) -> Svg {
        self.styled(OFF, side, color)
    }

    /// The picture as a file. The stroke through it stands in a gap of its own, so it reads on any icon.
    fn file(self, style: Style) -> String {
        let head = r#"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" "#;
        let line = r#"fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">"#;
        let body = self.line();
        match style {
            Style::Line => format!("{head}{line}{body}</svg>"),
            Style::Solid => format!(r#"{head}><path fill="black" d="{}"/></svg>"#, self.solid()),
            Style::Off => {
                let gap = r#"<mask id="gap" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><path d="M0 0h24v24H0z" fill="white" stroke="none"/><path d="M2 2l20 20" stroke="black" stroke-width="6"/></mask>"#;
                format!(r#"{head}{line}{gap}<g mask="url(#gap)">{body}</g><path d="M2 2l20 20"/></svg>"#)
            }
        }
    }
}

/// Gives GPUI the icons of this package, and those of the component library for everything else.
pub struct Assets;

impl AssetSource for Assets {
    fn load(&self, path: &str) -> gpui_kit::Result<Option<Cow<'static, [u8]>>> {
        let Some(name) = path.strip_prefix(FOLDER) else { return gpui_kit::assets::Assets.load(path) };
        let (name, style) = match (name.strip_suffix(OFF), name.strip_suffix(SOLID)) {
            (Some(name), _) => (name, Style::Off),
            (_, Some(name)) => (name, Style::Solid),
            _ => (name, Style::Line),
        };
        Ok(Icon::ALL.iter().find(|icon| icon.name() == name).map(|icon| Cow::Owned(icon.file(style).into_bytes())))
    }

    fn list(&self, path: &str) -> gpui_kit::Result<Vec<SharedString>> {
        gpui_kit::assets::Assets.list(path)
    }
}
