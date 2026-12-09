//! The outputs: each emitter writes one surface's files from the resolved contexts.

pub mod rust;

use std::path::{Path, PathBuf};

use crate::{Error, FsLoader, Input, Resolver, TokenSet};

/// One generated file: its path from the repository root, and its text.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Output {
    /// The path from the repository root.
    pub path: PathBuf,
    /// The file's text.
    pub contents: String,
}

/// The token set resolved in each context the outputs need: mode × density.
#[derive(Debug, Clone)]
pub struct Contexts {
    /// Light ground, comfortable density.
    pub light: TokenSet,
    /// Dark ground, comfortable density.
    pub dark: TokenSet,
    /// Light ground, compact density.
    pub light_compact: TokenSet,
    /// Dark ground, compact density.
    pub dark_compact: TokenSet,
}

impl Contexts {
    /// Resolves the four contexts through a resolver with the modifiers `mode` (light, dark) and `density`
    /// (comfortable, compact).
    pub fn read(resolver: &Resolver) -> Result<Contexts, Error> {
        let at = |mode: &str, density: &str| {
            let input: Input = [("mode", mode), ("density", density)]
                .iter()
                .map(|(m, c)| ((*m).to_owned(), (*c).to_owned()))
                .collect();
            TokenSet::read(&resolver.merged(&input)?)
        };
        Ok(Contexts {
            light: at("light", "comfortable")?,
            dark: at("dark", "comfortable")?,
            light_compact: at("light", "compact")?,
            dark_compact: at("dark", "compact")?,
        })
    }
}

/// Every output of the Allied token set in the repository at `root` (its sources in `tokens/`).
pub fn allied(root: &Path) -> Result<Vec<Output>, Error> {
    let resolver = Resolver::load(&FsLoader, &root.join("tokens/resolver.json"))?;
    let contexts = Contexts::read(&resolver)?;
    let generated = Path::new("crates/am-tokens/src/generated");
    Ok(vec![
        Output { path: generated.join("mod.rs"), contents: rust::module() },
        Output { path: generated.join("kinds.rs"), contents: rust::kinds(&contexts)? },
        Output { path: generated.join("neutral.rs"), contents: rust::theme(&rust::ThemeNames::NEUTRAL, &contexts)? },
        Output { path: generated.join("terminal.rs"), contents: rust::terminal(&contexts)? },
    ])
}
