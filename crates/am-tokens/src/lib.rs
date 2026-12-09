//! Design tokens as data: the colour roles a frontend draws with, the themes that fill them, and the colour maths that
//! fits a theme to what a surface can show.
//!
//! The crate names no rendering library. A frontend resolves a [`Theme`] into a [`Look`] for its surface
//! ([`Theme::look`]) and converts each [`Paint`] of the look's [`Palette`] into its own colour type with
//! [`Palette::map`]. Widgets ask for roles (`t1`, `accent`, `fail`), never for a colour. An app offers its own
//! themes beside the built-in [`NEUTRAL`] through [`Themes`].

pub mod colour;
mod paint;
mod palette;
mod themes;

pub use paint::{Depth, Paint};
pub use palette::Palette;
pub use themes::{Look, Shade, Theme, Themes, MONO, NEUTRAL};
