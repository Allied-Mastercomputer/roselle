//! Themes are found in `tokens/themes/`: pairs of light and dark files that become contexts of the `theme` modifier.

use std::path::Path;

use am_tokens_gen::emit::{rust, shared_themes, web, Contexts};
use am_tokens_gen::{allied_loader, Error, MapLoader, Resolver, TokenSet, Value, ALLIED_RESOLVER};

const LIGHT: &str = r#"{ "color": { "accent": { "default": { "$value": "{primitive.color.teal.700}" } } } }"#;
const DARK: &str = r#"{ "color": { "surface": { "ground": { "$value": "{primitive.color.brand.950}" } } } }"#;

fn with_dusk() -> MapLoader {
    allied_loader()
        .with("tokens/themes/dusk.light.tokens.json", LIGHT)
        .with("tokens/themes/dusk.dark.tokens.json", DARK)
}

fn resolver(loader: &MapLoader) -> Result<Resolver, Error> {
    Resolver::load_with_themes(loader, Path::new(ALLIED_RESOLVER))
}

fn colour(set: &TokenSet, path: &str) -> Option<am_tokens_gen::Color> {
    match &set.get(path)?.value {
        Value::Color(c) => Some(*c),
        _ => None,
    }
}

#[test]
fn a_theme_overrides_on_its_ground_and_neutral_stays_the_default() {
    let resolver = resolver(&with_dusk()).unwrap();
    assert!(resolver.themes().any(|name| name == "dusk"));
    let neutral = Contexts::read(&resolver).unwrap();
    let dusk = Contexts::read_theme(&resolver, "dusk").unwrap();
    let accent = "color.accent.default";
    let ground = "color.surface.ground";
    assert!(colour(&dusk.light, accent).is_some() && colour(&dusk.dark, ground).is_some());
    assert_ne!(colour(&dusk.light, accent), colour(&neutral.light, accent));
    assert_eq!(colour(&dusk.dark, accent), colour(&neutral.dark, accent), "the dark file does not set the accent");
    assert_ne!(colour(&dusk.dark, ground), colour(&neutral.dark, ground));
    assert_eq!(
        colour(&dusk.light, ground),
        colour(&neutral.light, ground),
        "the dark file applies on a dark ground only"
    );
    let again = Contexts::read_theme(&resolver, "neutral").unwrap();
    assert_eq!(colour(&again.light, accent), colour(&neutral.light, accent));
}

#[test]
fn every_theme_multiplies_the_contexts() {
    let plain = Resolver::load_with_themes(&allied_loader(), Path::new(ALLIED_RESOLVER)).unwrap();
    let themed = resolver(&with_dusk()).unwrap();
    assert_eq!(
        themed.inputs().len(),
        plain.inputs().len() + 16,
        "one more theme, sixteen contexts of layer, mode and density"
    );
}

#[test]
fn a_half_theme_or_a_stray_file_is_refused() {
    let half = allied_loader().with("tokens/themes/dusk.light.tokens.json", LIGHT);
    assert!(matches!(resolver(&half), Err(Error::Resolver { what }) if what.contains("both a light and a dark")));
    let stray = with_dusk().with("tokens/themes/notes.json", "{}");
    assert!(matches!(resolver(&stray), Err(Error::Resolver { what }) if what.contains("<name>.light.tokens.json")));
    let loud = allied_loader()
        .with("tokens/themes/Dusk.light.tokens.json", LIGHT)
        .with("tokens/themes/Dusk.dark.tokens.json", DARK);
    assert!(matches!(resolver(&loud), Err(Error::Resolver { what }) if what.contains("lowercase")));
    let taken = with_dusk()
        .with("tokens/themes/neutral.light.tokens.json", LIGHT)
        .with("tokens/themes/neutral.dark.tokens.json", DARK);
    assert!(matches!(resolver(&taken), Err(Error::Resolver { what }) if what.contains("twice")));
}

#[test]
fn a_theme_reaches_the_rust_and_web_outputs() {
    let resolver = resolver(&with_dusk()).unwrap();
    let shared = shared_themes(&resolver).unwrap();
    let names: Vec<rust::SharedNames> = shared.iter().map(|(n, _)| n.clone()).collect();
    let module = rust::module(&names);
    assert!(module.contains("mod dusk;") && module.contains("pub use dusk::{DUSK, DUSK_TOKENS};"));
    assert!(module.contains("&DUSK"));
    let dusk = shared.iter().find(|(n, _)| n.name == "dusk").unwrap();
    let code = rust::shared_theme(&dusk.0, &dusk.1).unwrap();
    assert!(code.contains("pub const DUSK: crate::Theme") && code.contains("pub const DUSK_TOKENS: crate::TokenTheme"));
    let base = Contexts::read(&resolver).unwrap();
    let web_themes = vec![("dusk".to_owned(), dusk.1.clone())];
    let css = web::themes_css(&base, &web_themes);
    assert!(css.contains("[data-theme=\"dusk\"] {\n  color-scheme: only light;\n  --am-color-accent-default: var(--am-primitive-color-teal-700);"));
    assert!(css.contains("--am-color-surface-ground: var(--am-primitive-color-brand-950);"));
    assert!(
        web::tokens_ts(&base, &["dusk".to_owned()]).contains("export const themes = [\"neutral\", \"dusk\"] as const;")
    );
}

#[test]
fn the_shared_themes_are_in_the_source() {
    let root = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tokens/resolver.json");
    let resolver = Resolver::load_with_themes(&am_tokens_gen::FsLoader, &root).unwrap();
    let names: Vec<&str> = resolver.themes().collect();
    assert_eq!(names, ["catppuccin", "github", "gruvbox", "nord", "rose-pine", "steel", "tokyo-night"]);
    let neutral = Contexts::read(&resolver).unwrap();
    for name in names {
        let themed = Contexts::read_theme(&resolver, name).unwrap();
        for (theme, own) in [(&themed.light, &neutral.light), (&themed.dark, &neutral.dark)] {
            let looks =
                |set| ["color.surface.ground", "color.text.primary", "color.accent.default"].map(|p| colour(set, p));
            assert_ne!(looks(theme), looks(own), "{name}");
        }
        assert_ne!(
            colour(&themed.light, "color.surface.ground"),
            colour(&themed.dark, "color.surface.ground"),
            "{name}"
        );
    }
}

#[test]
fn theme_names_become_rust_names() {
    let names = rust::SharedNames::new("tokyo-night").unwrap();
    assert_eq!((names.module.as_str(), names.prefix.as_str()), ("tokyo_night", "TOKYO_NIGHT"));
    assert!(names.doc.contains("Tokyo Night"));
    assert!(rust::SharedNames::new("9lives").is_err());
}
