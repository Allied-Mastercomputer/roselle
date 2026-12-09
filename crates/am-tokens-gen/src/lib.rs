//! The token generator: reads a DTCG 2025.10 token set through its resolver, resolves aliases into typed values, and
//! (in later modules) checks the set and writes each surface's outputs.
//!
//! [`Resolver`] reads the resolver document and merges the sources a choice of contexts ([`Input`]) selects;
//! [`TokenSet::read`] turns the merged tree into [`Token`]s with their aliases resolved. Documents come through a
//! [`Loader`], so tests run from memory.

pub mod checks;
pub mod emit;
mod error;
mod merge;
mod resolver;
mod set;
mod tree;
mod value;

pub use error::Error;
pub use resolver::{FsLoader, Input, Loader, MapLoader, Modifier, Resolver};
pub use set::{Token, TokenSet};
pub use value::{
    Border, Color, Dimension, DimensionUnit, Duration, Shadow, StrokeStyle, Transition, Type, Typography, Value,
};
