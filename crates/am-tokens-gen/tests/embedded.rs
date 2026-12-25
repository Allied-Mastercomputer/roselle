//! The compiled-in source matches `tokens/`, and an app theme lays over it on both grounds.

use std::path::{Path, PathBuf};

use am_tokens_gen::emit::{app_theme, rust::ThemeNames, Contexts};
use am_tokens_gen::{allied, allied_with_theme, MapLoader, Value, ALLIED_FILES};

fn files(dir: &Path, out: &mut Vec<String>, root: &Path) {
    for path in std::fs::read_dir(dir).into_iter().flatten().flatten().map(|e| e.path()) {
        if path.is_dir() {
            files(&path, out, root);
        } else if let Ok(relative) = path.strip_prefix(root) {
            out.push(relative.to_string_lossy().replace('\\', "/"));
        }
    }
}

#[test]
fn every_source_file_is_compiled_in_as_it_is() {
    let root = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let mut on_disk = Vec::new();
    files(&root.join("tokens"), &mut on_disk, &root);
    on_disk.sort();
    let mut embedded: Vec<String> = ALLIED_FILES.iter().map(|(p, _)| (*p).to_owned()).collect();
    embedded.sort();
    assert_eq!(embedded, on_disk, "every file of tokens/ is compiled in");
    for (path, json) in ALLIED_FILES {
        assert_eq!(std::fs::read_to_string(root.join(path)).unwrap(), *json, "{path}");
    }
    assert!(Contexts::read(&allied().unwrap()).is_ok());
}

#[test]
fn an_app_theme_lays_over_both_grounds() {
    const NAMES: ThemeNames = ThemeNames { name: "dusk", prefix: "DUSK", krate: "am_tokens", doc: "A test theme." };
    let loader = MapLoader::default()
        .with("t/light.json", r#"{ "color": { "accent": { "default": { "$value": "{primitive.color.teal.700}" } } } }"#)
        .with(
            "t/dark.json",
            r#"{ "color": { "surface": { "ground": { "$value": "{primitive.color.brand.950}" } } } }"#,
        );
    let theme = app_theme(&NAMES, &loader, Path::new("t/light.json"), Path::new("t/dark.json")).unwrap();
    assert!(theme.rust.contains("pub const DUSK: am_tokens::Theme"));
    assert!(theme.rust.contains("pub const DUSK_TOKENS: am_tokens::TokenTheme"));
    assert!(theme
        .css
        .contains("[data-theme=\"dusk\"] {\n  color-scheme: only light;\n  --am-color-accent-default: var(--am-primitive-color-teal-700);"));
    assert!(theme
        .css
        .contains("[data-mode=\"dark\"] [data-theme=\"dusk\"]:not([data-mode=\"light\"]) {\n  color-scheme: dark;"));
    assert!(theme.css.contains("--am-color-surface-ground: var(--am-primitive-color-brand-950);"));
    let base = Contexts::read(&allied().unwrap()).unwrap();
    let themed =
        Contexts::read(&allied_with_theme(&loader, Path::new("t/light.json"), Path::new("t/dark.json")).unwrap())
            .unwrap();
    let accent = |set: &am_tokens_gen::TokenSet| match &set.get("color.accent.default").unwrap().value {
        Value::Color(colour) => colour.oklch,
        other => panic!("{other:?}"),
    };
    assert_ne!(accent(&themed.light), accent(&base.light));
    assert_eq!(accent(&themed.dark), accent(&base.dark), "the dark mode sets its own accent after the light theme");
}
