//! Design tokens as data: the colour roles a frontend draws with, the themes that fill them, and the colour maths that
//! fits a theme to what a surface can show.
//!
//! The crate names no rendering library. A frontend resolves a [`Theme`] into a [`Look`] for its surface
//! ([`Theme::look`]) and converts each [`Paint`] of the look's [`Palette`] into its own colour type with
//! [`Palette::map`]. Widgets ask for roles (`t1`, `accent`, `fail`), never for a colour. An app offers its own
//! themes beside the built-in [`NEUTRAL`] through [`Themes`].
//!
//! A program that draws its own window takes its tokens from [`window`]: colours with their transparency, sizes, text
//! styles, shadows and motion.
//!
//! The full terminal layer ([`TokenTheme`]: every colour role at each depth, text roles, glyphs, cells) and the
//! built-in theme's constants are generated from the token source (`crates/am-tokens-gen/tokens/`) by `am-tokens-gen`.

pub mod colour;
#[rustfmt::skip]
mod generated;
mod paint;
mod palette;
mod term;
mod themes;
pub mod window;

pub use generated::{
    Cells, Glyphs, Roles, TerminalMotion, TextRoles, Tiers, CELLS, COMFORTABLE, COMPACT, GLYPHS, MONO, MOTION, NEUTRAL,
    NEUTRAL_TOKENS, SHARED_THEMES, SHARED_TOKENS, TIERS,
};
pub use paint::{Depth, Paint};
pub use palette::Palette;
pub use term::{Attrs, Glyph, Spacing, TermPaint, TextRole, TokenLook, TokenTheme};
pub use themes::{shared, shared_tokens, Look, Shade, Theme, Themes};
