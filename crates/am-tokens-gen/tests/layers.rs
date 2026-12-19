//! App layers and glass levels: what a layer changes reaches `[data-layer]`, a glass level becomes a utility and a
//! design-system class, and the checks hold layers to overrides of shape, type and spacing.

use std::path::Path;

use am_tokens_gen::checks::{self, Finding};
use am_tokens_gen::emit::{design_system, web, Contexts};
use am_tokens_gen::{allied_loader, Error, Resolver, ALLIED_RESOLVER};

const READING: &str = r#"{
  "radius": { "card": { "$value": "{primitive.radius.xl}" } },
  "typography": { "body": { "$value": {
    "fontFamily": "{primitive.font.family.sans}",
    "fontSize": { "value": 16, "unit": "px" },
    "fontWeight": 400,
    "letterSpacing": { "value": -0.2, "unit": "px" },
    "lineHeight": 1.6
  } } }
}"#;

const GLASS: &str = r#"{
  "glass": { "panel": {
    "fill": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [1, 1, 1], "alpha": 0.05 } },
    "border": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [1, 1, 1], "alpha": 0.08 } },
    "blur": { "$type": "dimension", "$value": { "value": 16, "unit": "px" } },
    "saturate": { "$type": "number", "$value": 1.5 },
    "brightness": { "$type": "number", "$value": 1.15 },
    "shadow": { "$type": "shadow", "$value": [
      { "color": { "colorSpace": "srgb", "components": [1, 1, 1], "alpha": 0.145 },
        "offsetX": { "value": 0, "unit": "px" }, "offsetY": { "value": 0, "unit": "px" },
        "blur": { "value": 0, "unit": "px" }, "spread": { "value": 1, "unit": "px" } },
      { "color": { "colorSpace": "srgb", "components": [0, 0, 0], "alpha": 0.32 },
        "offsetX": { "value": 0, "unit": "px" }, "offsetY": { "value": 2, "unit": "px" },
        "blur": { "value": 2, "unit": "px" }, "spread": { "value": 0, "unit": "px" } },
      { "color": { "colorSpace": "srgb", "components": [0, 0, 0], "alpha": 1 },
        "offsetX": { "value": 0, "unit": "px" }, "offsetY": { "value": 0, "unit": "px" },
        "blur": { "value": 0, "unit": "px" }, "spread": { "value": 1, "unit": "px" } }
    ] }
  } }
}"#;

fn contexts(reading: &str, glass: &str) -> Result<Contexts, Error> {
    let loader = allied_loader()
        .with("tokens/layers/reading.tokens.json", reading)
        .with("tokens/semantic/glass.tokens.json", glass);
    Contexts::read(&Resolver::load_with_themes(&loader, Path::new(ALLIED_RESOLVER))?)
}

#[test]
fn a_layer_writes_only_what_it_changes() {
    let contexts = contexts(READING, "{}").unwrap();
    let names: Vec<&str> = contexts.layers.iter().map(|(name, _)| name.as_str()).collect();
    assert_eq!(names, ["workspace", "reading"]);
    let css = web::tokens_css(&contexts);
    assert!(!css.contains("[data-layer=\"workspace\"]"), "an empty layer writes no rule");
    let reading = css.split("[data-layer=\"reading\"] {").nth(1).unwrap().split('}').next().unwrap();
    assert!(reading.contains("--am-radius-card: var(--am-primitive-radius-xl);"), "{reading}");
    assert!(reading.contains("--am-typography-body-font-size: 16px;"), "{reading}");
    assert!(reading.contains("--am-typography-body-letter-spacing: -0.2px;"), "{reading}");
    assert!(reading.contains("--am-typography-body-line-height: 1.6;"), "{reading}");
    assert!(!reading.contains("--am-color-"), "{reading}");
    assert!(css.find("[data-layer=").unwrap() < css.find("[data-density=").unwrap());
    assert!(checks::run(&contexts).is_empty(), "{:?}", checks::run(&contexts));
}

#[test]
fn a_layer_may_not_change_colour_or_add_tokens() {
    let reading = r#"{
      "color": { "text": { "primary": { "$value": "{color.text.secondary}" } } },
      "radius": { "page": { "$type": "dimension", "$value": { "value": 2, "unit": "px" } } }
    }"#;
    let findings = checks::run(&contexts(reading, "{}").unwrap());
    assert!(findings.iter().any(
        |f| matches!(f, Finding::LayerColour { layer, path } if layer == "reading" && path == "color.text.primary")
    ));
    assert!(findings
        .iter()
        .any(|f| matches!(f, Finding::LayerOnly { layer, path } if layer == "reading" && path == "radius.page")));
}

#[test]
fn a_glass_level_becomes_a_utility_and_a_class() {
    let contexts = contexts("{}", GLASS).unwrap();
    assert!(checks::run(&contexts).is_empty(), "{:?}", checks::run(&contexts));
    let tokens = web::tokens_css(&contexts);
    assert!(tokens.contains("--am-glass-panel-blur: 16px;"));
    assert!(tokens.contains("--am-glass-panel-saturate: 1.5;"));
    let shadow = tokens.lines().find(|l| l.contains("--am-glass-panel-shadow:")).unwrap();
    assert_eq!(shadow.matches("0px 0px 0px 1px").count(), 2, "both rings: {shadow}");
    let theme = web::theme_css(&contexts);
    let utility = theme.split("@utility am-material-glass-panel {").nth(1).unwrap();
    assert!(utility.contains(
        "backdrop-filter: blur(var(--am-glass-panel-blur)) saturate(var(--am-glass-panel-saturate)) brightness(var(--am-glass-panel-brightness));"
    ));
    assert!(utility.contains("box-shadow: var(--am-glass-panel-shadow);"));
    let doc = design_system::document(&contexts, &[]).unwrap();
    let css = design_system::tokens_css(&doc);
    assert!(css.contains(".am-material-glass-panel {"));
    assert!(css.contains("--am-glass-panel-fill: #ffffff0d;"), "{css}");
}

#[test]
fn a_glass_level_needs_every_part() {
    let glass = r#"{ "glass": { "menu": { "fill": { "$type": "color",
      "$value": { "colorSpace": "srgb", "components": [1, 1, 1], "alpha": 0.05 } },
      "blur": { "$type": "number", "$value": 16 } } } }"#;
    let findings = checks::run(&contexts("{}", glass).unwrap());
    let missing: Vec<&str> = findings
        .iter()
        .filter_map(|f| match f {
            Finding::Glass { level, part, .. } if level == "glass.menu" => Some(*part),
            _ => None,
        })
        .collect();
    assert_eq!(missing, ["border", "blur", "saturate", "brightness", "shadow"]);
}

#[test]
fn text_styles_keep_letter_spacing_everywhere() {
    let contexts = contexts(READING, "{}").unwrap();
    let theme = web::theme_css(&contexts);
    assert!(theme.contains("--text-body--letter-spacing: var(--am-typography-body-letter-spacing);"));
    let doc = design_system::document(&contexts, &[]).unwrap();
    let css = design_system::tokens_css(&doc);
    let reading = css.split("[data-layer=\"reading\"] .am-typography-body {").nth(1).unwrap();
    assert!(reading.starts_with("\n  font-family: var(--font-sans);\n  font-size: 16px;"), "{reading}");
    assert!(reading.contains("letter-spacing: -0.2px;"), "{reading}");
    let values = css.split("[data-layer=\"reading\"] {").nth(1).unwrap().split('}').next().unwrap();
    assert!(values.contains("--am-radius-card:") && !values.contains("--am-color-"), "{values}");
    assert!(!css.contains("[data-layer=\"workspace\"]"));
}
