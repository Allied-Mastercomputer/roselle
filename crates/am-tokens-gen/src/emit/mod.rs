//! The outputs: each emitter writes one surface's files from the resolved contexts.

pub mod docs;
pub mod rust;
pub mod web;

use std::path::{Path, PathBuf};

use crate::checks::{self, Finding};
use crate::{Error, FsLoader, Input, Loader, Resolver, TokenSet};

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

/// An app theme's outputs and what the checks found in it.
#[derive(Debug, Clone)]
pub struct AppTheme {
    /// The Rust constants (`<PREFIX>` and `<PREFIX>_TOKENS`), naming the token crate as `am_tokens`.
    pub rust: String,
    /// The CSS rules under `[data-theme="<name>"]`.
    pub css: String,
    /// The checks' findings on the themed set.
    pub findings: Vec<Finding>,
}

/// The outputs of an app theme laid over Allied's compiled-in source: `light` and `dark` are DTCG files read through
/// `loader`.
pub fn app_theme(names: &rust::ThemeNames, loader: &dyn Loader, light: &Path, dark: &Path) -> Result<AppTheme, Error> {
    let base = Contexts::read(&crate::allied()?)?;
    let themed = Contexts::read(&crate::allied_with_theme(loader, light, dark)?)?;
    Ok(AppTheme {
        rust: rust::theme(names, &themed)?,
        css: web::theme_block(names.name, &base, &themed),
        findings: checks::run(&themed),
    })
}

/// Every output of the Allied token set in the repository at `root` (its sources in `crates/am-tokens-gen/tokens/`).
pub fn allied(root: &Path) -> Result<Vec<Output>, Error> {
    let resolver = Resolver::load(&FsLoader, &root.join("crates/am-tokens-gen/tokens/resolver.json"))?;
    let contexts = Contexts::read(&resolver)?;
    let generated = Path::new("crates/am-tokens/src/generated");
    let web_dir = Path::new("web/tokens");
    Ok(vec![
        Output { path: generated.join("mod.rs"), contents: rust::module() },
        Output { path: generated.join("kinds.rs"), contents: rust::kinds(&contexts)? },
        Output { path: generated.join("neutral.rs"), contents: rust::theme(&rust::ThemeNames::NEUTRAL, &contexts)? },
        Output { path: generated.join("terminal.rs"), contents: rust::terminal(&contexts)? },
        Output { path: web_dir.join("package.json"), contents: web::package_json(env!("CARGO_PKG_VERSION")) },
        Output { path: web_dir.join("tokens.css"), contents: web::tokens_css(&contexts) },
        Output { path: web_dir.join("theme.css"), contents: web::theme_css(&contexts) },
        Output { path: web_dir.join("tokens.ts"), contents: web::tokens_ts(&contexts) },
        Output { path: web_dir.join("native.json"), contents: web::native_json(&contexts)? },
        Output { path: PathBuf::from("docs/tokens.html"), contents: docs::page(&contexts) },
    ])
}
