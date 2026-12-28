//! The tokens of a program that draws its own window: colours with their transparency, sizes in logical pixels, text
//! styles, shadows and motion. Plain numbers, so any drawing library can take them.
//!
//! [`theme`] picks a theme by name and [`WindowTheme::on`] its look on a ground; what no theme changes is a constant.

pub use crate::generated::window::{
    BorderWidth, Density, Elevation, Ink, Motion, Opacity, Radius, Ratio, Size, TextStyles, BORDER_WIDTH, COMFORTABLE,
    COMPACT, INK, MOTION, OPACITY, PENS, RADIUS, RATIO, SIZE, TEXT_STYLES, THEMES,
};
use crate::{Roles, Shade};

/// A colour with its transparency, in sRGB.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct Rgba {
    pub r: u8,
    pub g: u8,
    pub b: u8,
    /// 255 covers what is behind it.
    pub a: u8,
}

impl Rgba {
    /// The colour written as `0xRRGGBBAA`.
    #[must_use]
    pub const fn hex(rgba: u32) -> Rgba {
        let [r, g, b, a] = rgba.to_be_bytes();
        Rgba { r, g, b, a }
    }

    /// The colour as `0xRRGGBBAA`.
    #[must_use]
    pub const fn to_hex(self) -> u32 {
        u32::from_be_bytes([self.r, self.g, self.b, self.a])
    }
}

/// How a piece of text is set.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct TextStyle {
    /// The font families, first choice first.
    pub families: &'static [&'static str],
    /// The size in logical pixels.
    pub size: f32,
    /// 100 to 900.
    pub weight: u16,
    /// The height of a line in logical pixels.
    pub line_height: f32,
    /// What is added between two letters, in logical pixels.
    pub letter_spacing: f32,
}

/// One layer of a shadow, in logical pixels.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Shadow {
    pub x: f32,
    pub y: f32,
    /// The blur as CSS counts it: twice the deviation of the spread of light.
    pub blur: f32,
    pub spread: f32,
    pub color: Rgba,
}

/// How something changes over time.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Transition {
    pub duration_ms: u32,
    pub delay_ms: u32,
    /// The control points of the curve, as in `cubic-bezier(x1, y1, x2, y2)`.
    pub curve: [f32; 4],
}

/// A theme's look on one ground.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct WindowLook {
    pub colors: Roles<Rgba>,
    pub elevation: Elevation,
}

/// A theme on both grounds.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct WindowTheme {
    /// The name a user selects it by.
    pub name: &'static str,
    pub dark: WindowLook,
    pub light: WindowLook,
}

impl WindowTheme {
    /// The look on a ground of `shade`.
    #[must_use]
    pub fn on(&self, shade: Shade) -> &WindowLook {
        match shade {
            Shade::Dark => &self.dark,
            Shade::Light => &self.light,
        }
    }
}

/// The theme called `name`.
#[must_use]
pub fn theme(name: &str) -> Option<&'static WindowTheme> {
    THEMES.iter().copied().find(|theme| theme.name == name)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{Paint, NEUTRAL, SHARED_THEMES};

    #[test]
    fn every_theme_has_a_window_look_in_its_own_colours() {
        let named: Vec<_> = [&NEUTRAL].into_iter().chain(SHARED_THEMES.iter().copied()).collect();
        assert_eq!(THEMES.len(), named.len());
        for full in named {
            let window = theme(full.name).expect("a window theme of the same name");
            for shade in [Shade::Dark, Shade::Light] {
                let colors = window.on(shade).colors;
                assert_eq!(colors.surface_overlay.a, 255, "{}", full.name);
                assert!(colors.surface_scrim.a < 255, "{} dims nothing", full.name);
                assert!(window.on(shade).elevation.menu.len() > 1, "{} lifts no menu", full.name);
                assert!(matches!(full.tokens_on(shade).roles.accent_default.rgb, Paint::Rgb(..)));
            }
        }
        assert!(theme("no-such-theme").is_none());
    }

    #[test]
    fn a_colour_reads_back_as_it_was_written() {
        let color = Rgba::hex(0x1234_5678);
        assert_eq!(color, Rgba { r: 0x12, g: 0x34, b: 0x56, a: 0x78 });
        assert_eq!(color.to_hex(), 0x1234_5678);
    }

    #[test]
    fn compact_is_never_larger_than_comfortable() {
        for (name, comfortable, compact) in [
            ("control", COMFORTABLE.control_height, COMPACT.control_height),
            ("inset", COMFORTABLE.inset, COMPACT.inset),
        ] {
            assert!(compact <= comfortable, "{name}");
        }
    }
}
