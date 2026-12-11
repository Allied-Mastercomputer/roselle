//! The token generator: reads a DTCG 2025.10 token set through its resolver, resolves aliases into typed values, checks
//! the set ([`checks`]) and writes each surface's outputs ([`emit`]); Allied's own source is compiled in ([`allied`]),
//! so an app lays its theme over it ([`emit::app_theme`]).
//!
//! [`Resolver`] reads the resolver document and merges the sources a choice of contexts ([`Input`]) selects;
//! [`TokenSet::read`] turns the merged tree into [`Token`]s with their aliases resolved. Documents come through a
//! [`Loader`], so tests run from memory.

pub mod checks;
mod embedded;
pub mod emit;
mod error;
mod merge;
mod resolver;
pub mod seed;
mod set;
mod tree;
mod value;

pub use embedded::{allied, allied_loader, allied_with_theme, ALLIED_FILES, ALLIED_RESOLVER};
pub use error::Error;
pub use resolver::{FsLoader, Input, Loader, MapLoader, Modifier, Resolver, APP_THEME, NEUTRAL_THEME};
pub use set::{Token, TokenSet};
pub use value::{
    Border, Color, Dimension, DimensionUnit, Duration, Shadow, StrokeStyle, Transition, Type, Typography, Value,
};
