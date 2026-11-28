//! The terminal kit a harness draws with: the design tokens and the pets in ratatui terms
//! ([`theme`], [`mascot`]), what the terminal can do ([`caps`]), and stateless widgets that take tokens and
//! data, never application state ([`widgets`]).

pub mod caps;
pub mod mascot;
pub mod snap;
#[allow(unsafe_code, reason = "libc isatty and raw-mode reads of the terminal")]
pub mod term;
pub mod theme;
pub mod widgets;
