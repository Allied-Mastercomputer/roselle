//! Allied's token source, compiled in, so an app reads it by tag with no checkout of its own, and the way an app lays
//! its theme over it.

use std::path::Path;

use serde_json::Value as Json;

use crate::{Error, Loader, MapLoader, Resolver};

/// The resolver's path inside [`allied_loader`].
pub const ALLIED_RESOLVER: &str = "tokens/resolver.json";

/// Every file of `tokens/`, by its path from the repository root.
pub const ALLIED_FILES: [(&str, &str); 15] = [
    ("tokens/component/component.tokens.json", include_str!("../../../tokens/component/component.tokens.json")),
    ("tokens/density/compact.tokens.json", include_str!("../../../tokens/density/compact.tokens.json")),
    ("tokens/modes/dark.tokens.json", include_str!("../../../tokens/modes/dark.tokens.json")),
    ("tokens/primitive/color.tokens.json", include_str!("../../../tokens/primitive/color.tokens.json")),
    ("tokens/primitive/motion.tokens.json", include_str!("../../../tokens/primitive/motion.tokens.json")),
    ("tokens/primitive/scale.tokens.json", include_str!("../../../tokens/primitive/scale.tokens.json")),
    ("tokens/primitive/type.tokens.json", include_str!("../../../tokens/primitive/type.tokens.json")),
    ("tokens/resolver.json", include_str!("../../../tokens/resolver.json")),
    ("tokens/semantic/color.tokens.json", include_str!("../../../tokens/semantic/color.tokens.json")),
    ("tokens/semantic/density.tokens.json", include_str!("../../../tokens/semantic/density.tokens.json")),
    ("tokens/semantic/elevation.tokens.json", include_str!("../../../tokens/semantic/elevation.tokens.json")),
    ("tokens/semantic/motion.tokens.json", include_str!("../../../tokens/semantic/motion.tokens.json")),
    ("tokens/semantic/shape.tokens.json", include_str!("../../../tokens/semantic/shape.tokens.json")),
    ("tokens/semantic/type.tokens.json", include_str!("../../../tokens/semantic/type.tokens.json")),
    ("tokens/tui/tui.tokens.json", include_str!("../../../tokens/tui/tui.tokens.json")),
];

/// A loader holding Allied's token source.
#[must_use]
pub fn allied_loader() -> MapLoader {
    ALLIED_FILES.iter().fold(MapLoader::default(), |loader, (path, json)| loader.with(*path, json))
}

/// Allied's resolver, read from the compiled-in source.
pub fn allied() -> Result<Resolver, Error> {
    Resolver::load(&allied_loader(), Path::new(ALLIED_RESOLVER))
}

/// Allied's resolver with an app theme laid over it: `light` after the base sets (it applies on both grounds), `dark`
/// after the dark mode's own sources.
pub fn allied_with_theme(loader: &dyn Loader, light: &Path, dark: &Path) -> Result<Resolver, Error> {
    let light: Json = loader.load(light)?;
    let dark: Json = loader.load(dark)?;
    allied()?.with_theme(light, dark)
}
