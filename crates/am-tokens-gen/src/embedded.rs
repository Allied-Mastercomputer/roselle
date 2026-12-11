//! Allied's token source (`tokens/` inside this crate, so a git dependency carries it), compiled in, so an app reads it by
//! tag with no checkout of its own, and the way an app lays its theme over it.

use std::path::Path;

use serde_json::Value as Json;

use crate::{Error, Loader, MapLoader, Resolver};

/// The resolver's path inside [`allied_loader`].
pub const ALLIED_RESOLVER: &str = "tokens/resolver.json";

/// Every file of `tokens/` (the shared themes in `tokens/themes/` included), by its path from this crate; the build
/// script lists them.
pub const ALLIED_FILES: &[(&str, &str)] = include!(concat!(env!("OUT_DIR"), "/allied_files.rs"));

/// A loader holding Allied's token source.
#[must_use]
pub fn allied_loader() -> MapLoader {
    ALLIED_FILES.iter().fold(MapLoader::default(), |loader, (path, json)| loader.with(*path, json))
}

/// Allied's resolver with its shared themes, read from the compiled-in source.
pub fn allied() -> Result<Resolver, Error> {
    Resolver::load_with_themes(&allied_loader(), Path::new(ALLIED_RESOLVER))
}

/// Allied's resolver with an app theme laid over it, chosen by default: `light` applies on both grounds, `dark` on a
/// dark ground after the mode's own sources.
pub fn allied_with_theme(loader: &dyn Loader, light: &Path, dark: &Path) -> Result<Resolver, Error> {
    let light: Json = loader.load(light)?;
    let dark: Json = loader.load(dark)?;
    allied()?.with_theme(light, dark)
}
