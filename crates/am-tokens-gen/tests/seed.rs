//! Themes from palettes and from seed colours: the palettes give the shared theme files byte for byte, a seed gives a
//! theme that passes every check, and pins and errors behave.

use std::path::{Path, PathBuf};

use am_tokens_gen::emit::Contexts;
use am_tokens_gen::seed::{palette_theme, render, seed_theme};
use am_tokens_gen::{allied_loader, checks, Error, FsLoader, Loader, MapLoader, Resolver, ALLIED_RESOLVER};
use serde_json::{json, Value};

const SEED: &str = r##"{
  "title": "Dusk",
  "light": { "ground": "#f6f1ea", "accent": "#5b4bd5", "warm": "#d9822b", "cool": "#2f7fb5" },
  "dark":  { "ground": "#17151f", "accent": "#9d8cff", "warm": "#e0954f", "cool": "#58a6d6" }
}"##;

fn crate_dir() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR"))
}

fn base() -> Result<Value, Error> {
    FsLoader.load(&crate_dir().join("tokens/semantic/color.tokens.json"))
}

fn seeded(seed: &str) -> MapLoader {
    allied_loader().with("tokens/themes/dusk.seed.json", seed)
}

fn resolver(loader: &MapLoader) -> Result<Resolver, Error> {
    Resolver::load_with_themes(loader, Path::new(ALLIED_RESOLVER))
}

#[test]
fn the_palettes_give_the_shared_theme_files() {
    let bless = std::env::var_os("AM_TOKENS_BLESS").is_some();
    let palettes = FsLoader.list(&crate_dir().join("tokens/palettes")).unwrap();
    assert_eq!(palettes.len(), 6);
    let mut stale = Vec::new();
    for path in palettes {
        let palette = FsLoader.load(&path).unwrap();
        let (name, light, dark) = palette_theme(&path.display().to_string(), &palette, &base().unwrap()).unwrap();
        for (ground, document) in [("light", light), ("dark", dark)] {
            let file = crate_dir().join(format!("tokens/themes/{name}.{ground}.tokens.json"));
            let text = render(&document);
            if std::fs::read_to_string(&file).ok().as_deref() == Some(text.as_str()) {
                continue;
            }
            if bless {
                std::fs::write(&file, text).unwrap();
            } else {
                stale.push(file.display().to_string());
            }
        }
    }
    assert!(stale.is_empty(), "stale (AM_TOKENS_BLESS=1 cargo test -p am-tokens-gen --test seed): {stale:?}");
}

#[test]
fn a_seed_theme_passes_every_check() {
    let resolver = resolver(&seeded(SEED)).unwrap();
    assert!(resolver.themes().any(|name| name == "dusk"));
    let contexts = Contexts::read_theme(&resolver, "dusk").unwrap();
    let findings: Vec<String> = checks::run(&contexts).iter().map(ToString::to_string).collect();
    assert!(findings.is_empty(), "{} finding(s):\n{}", findings.len(), findings.join("\n"));
}

#[test]
fn a_seed_gives_its_own_grounds_and_terminal_values() {
    let (light, dark) =
        seed_theme("dusk", "dusk.seed.json", &serde_json::from_str(SEED).unwrap(), &base().unwrap()).unwrap();
    let ground = |doc: &Value| doc["color"]["surface"]["ground"]["$value"].clone();
    assert_eq!(ground(&light), json!("{primitive.color.dusk.bg0}"));
    assert_ne!(light["primitive"]["color"]["dusk"]["bg0"], dark["primitive"]["color"]["dusk"]["bg0"]);
    assert_eq!(dark["color"]["surface"]["ground"]["$extensions"]["allied"]["term"]["true"], json!("#17151F"));
    assert!(dark["color"]["surface"]["ground"]["$extensions"]["allied"]["term"]["256"].is_number());
}

#[test]
fn pinned_slots_and_roles_win() {
    let mut seed: Value = serde_json::from_str(SEED).unwrap();
    seed["slots"] = json!({ "dark": { "red": "#ff0000" } });
    seed["roles"] = json!({ "light": { "surface.hover": "bg3" } });
    let (light, dark) = seed_theme("dusk", "dusk.seed.json", &seed, &base().unwrap()).unwrap();
    assert_eq!(dark["primitive"]["color"]["dusk"]["red"]["$value"]["components"], json!([1, 0, 0]));
    assert_eq!(light["color"]["surface"]["hover"]["$value"], json!("{primitive.color.dusk.bg3}"));
}

#[test]
fn a_bad_seed_names_its_file_and_the_fault() {
    let fault =
        |seed: &str| match seed_theme("dusk", "dusk.seed.json", &serde_json::from_str(seed).unwrap(), &base().unwrap())
        {
            Err(Error::Resolver { what }) => what,
            other => panic!("expected a refusal, got {other:?}"),
        };
    let no_ground = SEED.replace(r##""ground": "#f6f1ea", "##, "");
    assert!(fault(&no_ground).starts_with("dusk.seed.json: `light.ground` is missing"));
    let bad_hex = SEED.replace("#5b4bd5", "purple");
    assert!(fault(&bad_hex).contains("`light.accent`: purple is not a #rrggbb colour"));
    assert!(fault(r#"{ "title": "Dusk" }"#).contains("`light` is missing"));
    assert!(fault(r#"{ "light": {} }"#).contains("`title` is missing"));
}

#[test]
fn a_seed_and_a_pair_of_one_name_are_refused() {
    let both = seeded(SEED)
        .with("tokens/themes/dusk.light.tokens.json", "{}")
        .with("tokens/themes/dusk.dark.tokens.json", "{}");
    assert!(matches!(resolver(&both), Err(Error::Resolver { what }) if what.contains("both a seed and")));
}
