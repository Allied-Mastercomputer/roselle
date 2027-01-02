//! The outputs: each emitter writes one surface's files from the resolved contexts.

pub mod dart;
mod dart_look;
pub mod design_system;
pub mod docs;
pub mod look;
pub mod rust;
pub mod web;
pub mod window;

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

/// The modifier that picks an app layer: a set of overrides an app lays over the shared core.
pub const LAYER: &str = "layer";

/// The token set resolved in each context the outputs need: mode × density, and each app layer.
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
    /// Each app layer but the default (the core), by name, on a light ground at comfortable density.
    pub layers: Vec<(String, TokenSet)>,
}

impl Contexts {
    /// Resolves the four contexts through a resolver with the modifiers `mode` (light, dark) and `density`
    /// (comfortable, compact), and each context of its `layer` modifier, if it has one.
    pub fn read(resolver: &Resolver) -> Result<Contexts, Error> {
        Contexts::read_with(resolver, &[])
    }

    /// The contexts of the theme called `theme`, through a resolver that has it.
    pub fn read_theme(resolver: &Resolver, theme: &str) -> Result<Contexts, Error> {
        Contexts::read_with(resolver, &[("theme", theme)])
    }

    fn read_with(resolver: &Resolver, extra: &[(&str, &str)]) -> Result<Contexts, Error> {
        let at = |mode: &str, density: &str, layer: &[(&str, &str)]| {
            let input: Input = [("mode", mode), ("density", density)]
                .iter()
                .chain(extra)
                .chain(layer)
                .map(|(m, c)| ((*m).to_owned(), (*c).to_owned()))
                .collect();
            TokenSet::read(&resolver.merged(&input)?)
        };
        let layers = match resolver.modifiers.iter().find(|m| m.name == LAYER) {
            Some(modifier) => modifier
                .context_names()
                .filter(|name| modifier.default.as_deref() != Some(*name))
                .map(|name| Ok((name.to_owned(), at("light", "comfortable", &[(LAYER, name)])?)))
                .collect::<Result<Vec<_>, Error>>()?,
            None => Vec::new(),
        };
        Ok(Contexts {
            light: at("light", "comfortable", &[])?,
            dark: at("dark", "comfortable", &[])?,
            light_compact: at("light", "compact", &[])?,
            dark_compact: at("dark", "compact", &[])?,
            layers,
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
    /// The Dart constants (`<name>Light` and `<name>Dark`), over the classes of `allied_ui`.
    pub dart: String,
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
        css: web::theme_block(names.name, &base, &themed)?,
        dart: dart::app_theme(names.name, &base, &themed)?,
        findings: checks::run(&themed),
    })
}

/// Every output of the Allied token set in the repository at `root` (its sources in `crates/am-tokens-gen/tokens/`).
pub fn allied(root: &Path) -> Result<Vec<Output>, Error> {
    let resolver = Resolver::load_with_themes(&FsLoader, &root.join("crates/am-tokens-gen/tokens/resolver.json"))?;
    let contexts = Contexts::read(&resolver)?;
    let shared = shared_themes(&resolver)?;
    let generated = Path::new("crates/am-tokens/src/generated");
    let web_dir = Path::new("design/tokens");
    let names: Vec<rust::SharedNames> = shared.iter().map(|(names, _)| names.clone()).collect();
    let web_themes: Vec<(String, Contexts)> =
        shared.iter().map(|(names, themed)| (names.name.clone(), themed.clone())).collect();
    let theme_names: Vec<String> = names.iter().map(|n| n.name.clone()).collect();
    let mut design = design_system::document(&contexts, &web_themes)?;
    let fonts = root.join(design_system::FONTS);
    design.fonts = design_system::faces(
        &std::fs::read_to_string(&fonts).map_err(|source| Error::Read { file: fonts.display().to_string(), source })?,
    )?;
    let design_dir = Path::new("design/design-system");
    let mut outputs = vec![
        Output { path: generated.join("mod.rs"), contents: rust::module(&names) },
        Output { path: generated.join("kinds.rs"), contents: rust::kinds(&contexts)? },
        Output { path: generated.join("neutral.rs"), contents: rust::theme(&rust::ThemeNames::NEUTRAL, &contexts)? },
        Output { path: generated.join("terminal.rs"), contents: rust::terminal(&contexts)? },
        Output { path: generated.join("window.rs"), contents: window::module(&contexts, &web_themes)? },
    ];
    for (names, themed) in &shared {
        outputs.push(Output {
            path: generated.join(format!("{}.rs", names.module)),
            contents: rust::shared_theme(names, themed)?,
        });
    }
    outputs.extend([
        Output { path: web_dir.join("package.json"), contents: web::package_json(env!("CARGO_PKG_VERSION")) },
        Output { path: web_dir.join("tokens.css"), contents: web::tokens_css(&contexts) },
        Output { path: web_dir.join("themes.css"), contents: web::themes_css(&contexts, &web_themes) },
        Output { path: web_dir.join("theme.css"), contents: web::theme_css(&contexts) },
        Output { path: web_dir.join("tokens.ts"), contents: web::tokens_ts(&contexts, &theme_names) },
        Output { path: web_dir.join("native.json"), contents: web::native_json(&contexts)? },
        Output { path: PathBuf::from("docs/tokens.html"), contents: docs::page(&contexts, &web_themes) },
        Output {
            path: design_dir.join("tokens.json"),
            contents: design_system::tokens_json(&design, env!("CARGO_PKG_VERSION"))?,
        },
        Output { path: design_dir.join("tokens.css"), contents: design_system::tokens_css(&design) },
    ]);
    let dart_dir = Path::new("design/flutter/tokens");
    for (path, contents) in dart::package(&contexts, &web_themes, env!("CARGO_PKG_VERSION"))? {
        outputs.push(Output { path: dart_dir.join(path), contents });
    }
    outputs.push(Output {
        path: PathBuf::from("design/flutter/ui/pubspec.yaml"),
        contents: dart::ui_pubspec(env!("CARGO_PKG_VERSION")),
    });
    Ok(outputs)
}

/// Every theme the resolver adds, with its names and its contexts, in name order.
pub fn shared_themes(resolver: &Resolver) -> Result<Vec<(rust::SharedNames, Contexts)>, Error> {
    resolver.themes().map(|name| Ok((rust::SharedNames::new(name)?, Contexts::read_theme(resolver, name)?))).collect()
}
