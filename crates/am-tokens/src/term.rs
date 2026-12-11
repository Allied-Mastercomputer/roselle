//! The terminal layer of the token set: colour roles at every colour depth, text roles with their attributes, glyphs
//! with ASCII fallbacks, and sizes in cells. The role lists come from the token source (`generated`); this module
//! holds the shapes they fill.

use crate::{Depth, Paint, Roles, TextRoles};

/// One colour role as a terminal shows it at each depth.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct TermPaint {
    /// The 24-bit colour.
    pub rgb: Paint,
    /// The xterm-256 colour: an index, or an RGB colour fitted when the look is taken.
    pub ansi256: Paint,
    /// The nearest of the 16 ANSI colours (0–15).
    pub ansi16: u8,
}

impl TermPaint {
    /// The paint for a surface of `depth`.
    #[must_use]
    pub fn at(self, depth: Depth) -> Paint {
        match depth {
            Depth::True => self.rgb,
            Depth::Ansi256 => self.ansi256.to_256(),
            Depth::Ansi16 => Paint::Indexed(self.ansi16),
            Depth::Mono => Paint::Terminal,
        }
    }
}

/// Text attributes, the terminal's typography.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash)]
#[allow(clippy::struct_excessive_bools, reason = "one switch per terminal attribute")]
pub struct Attrs {
    /// Bold.
    pub bold: bool,
    /// Dim (faint).
    pub dim: bool,
    /// Italic.
    pub italic: bool,
    /// Underlined.
    pub underline: bool,
    /// Foreground and background swapped.
    pub reverse: bool,
    /// Struck through.
    pub strike: bool,
}

impl Attrs {
    /// No attribute.
    pub const NONE: Attrs =
        Attrs { bold: false, dim: false, italic: false, underline: false, reverse: false, strike: false };
}

/// A text role: a colour with attributes, and the attributes that stand in for the colour in mono.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct TextRole {
    /// The colour.
    pub paint: TermPaint,
    /// The attributes drawn with the colour.
    pub attrs: Attrs,
    /// The attributes drawn in mono, where there is no colour.
    pub mono: Attrs,
}

/// A glyph set: its characters in order, and the ASCII ones that replace them where Unicode cannot be shown.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct Glyph {
    /// The Unicode characters; each takes one cell.
    pub unicode: &'static str,
    /// The ASCII fallback.
    pub ascii: &'static str,
}

impl Glyph {
    /// The characters to draw: Unicode, or the ASCII fallback.
    #[must_use]
    pub fn pick(self, unicode: bool) -> &'static str {
        if unicode {
            self.unicode
        } else {
            self.ascii
        }
    }
}

/// Row spacing and padding in cells, for one density.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct Spacing {
    /// Blank rows between list rows.
    pub row_gap: u16,
    /// Cells of padding inside a pane.
    pub padding: u16,
}

/// One theme's terminal look on one ground: every colour role and every text role.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TokenLook {
    /// The colour roles.
    pub roles: Roles,
    /// The text roles.
    pub text: TextRoles,
}

/// A theme's terminal looks on a dark and a light ground.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TokenTheme {
    /// The name a user selects it by.
    pub name: &'static str,
    /// On a dark ground.
    pub dark: TokenLook,
    /// On a light ground.
    pub light: TokenLook,
}
