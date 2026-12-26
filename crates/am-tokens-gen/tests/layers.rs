//! App layers, materials and glass on Allied's own tokens: what a layer changes reaches `[data-layer]`, a material is
//! one shadow list with both rings, a glass level becomes a utility and a design-system class, and the checks hold
//! layers to overrides of shape, type and spacing.

use std::path::Path;

use am_tokens_gen::checks::{self, Finding};
use am_tokens_gen::emit::{design_system, web, Contexts};
use am_tokens_gen::{allied_loader, Error, Resolver, ALLIED_RESOLVER};

const READING: &str = r#"{
  "radius": { "card": { "$value": "{primitive.radius.2xl}" } },
  "typography": { "body": { "$value": {
    "fontFamily": "{primitive.font.family.sans}",
    "fontSize": { "value": 16, "unit": "px" },
    "fontWeight": 400,
    "letterSpacing": { "value": -0.2, "unit": "px" },
    "lineHeight": 1.6
  } } }
}"#;

fn contexts(reading: &str, glass: Option<&str>) -> Result<Contexts, Error> {
    let mut loader = allied_loader().with("tokens/layers/reading.tokens.json", reading);
    if let Some(glass) = glass {
        loader = loader.with("tokens/semantic/glass.tokens.json", glass);
    }
    Contexts::read(&Resolver::load_with_themes(&loader, Path::new(ALLIED_RESOLVER))?)
}

/// The declarations of one rule of `css`, up to its closing brace.
fn rule<'a>(css: &'a str, selector: &str) -> &'a str {
    css.split(&format!("{selector} {{")).nth(1).and_then(|r| r.split('}').next()).unwrap_or_default()
}

#[test]
fn a_layer_writes_only_what_it_changes() {
    let contexts = contexts(READING, None).unwrap();
    let names: Vec<&str> = contexts.layers.iter().map(|(name, _)| name.as_str()).collect();
    assert_eq!(names, ["workspace", "reading", "mobile"]);
    let css = web::tokens_css(&contexts);
    let reading = rule(&css, "[data-layer=\"reading\"]");
    assert!(reading.contains("--am-radius-card: var(--am-primitive-radius-2xl);"), "{reading}");
    assert!(reading.contains("--am-typography-body-font-size: 16px;"), "{reading}");
    assert!(reading.contains("--am-typography-body-letter-spacing: -0.2px;"), "{reading}");
    assert!(reading.contains("--am-typography-body-line-height: 1.6;"), "{reading}");
    assert!(!reading.contains("--am-color-"), "{reading}");
    let workspace = rule(&css, "[data-layer=\"workspace\"]");
    assert!(workspace.contains("--am-typography-markdown-h1-font-size: 14px;"), "{workspace}");
    assert!(!workspace.contains("--am-typography-body-"), "{workspace}");
    assert!(css.find("[data-layer=").unwrap() < css.find("[data-density=").unwrap());
    assert!(checks::run(&contexts).is_empty(), "{:?}", checks::run(&contexts));
}

#[test]
fn a_layer_may_not_change_colour_or_add_tokens() {
    let reading = r#"{
      "color": { "text": { "primary": { "$value": "{color.text.secondary}" } } },
      "radius": { "page": { "$type": "dimension", "$value": { "value": 2, "unit": "px" } } }
    }"#;
    let findings = checks::run(&contexts(reading, None).unwrap());
    assert!(findings.iter().any(
        |f| matches!(f, Finding::LayerColour { layer, path } if layer == "reading" && path == "color.text.primary")
    ));
    assert!(findings
        .iter()
        .any(|f| matches!(f, Finding::LayerOnly { layer, path } if layer == "reading" && path == "radius.page")));
}

#[test]
fn a_material_is_one_shadow_list_with_both_rings() {
    let css = web::tokens_css(&contexts("{}", None).unwrap());
    for mode in [
        ":root,\n[data-theme=\"neutral\"]",
        ".dark,\n[data-mode=\"dark\"],\n.dark [data-theme=\"neutral\"]:not([data-mode=\"light\"]),\n[data-mode=\"dark\"] [data-theme=\"neutral\"]:not([data-mode=\"light\"])",
    ] {
        let medium = rule(&css, mode).lines().find(|l| l.contains("--am-elevation-medium:")).unwrap();
        assert_eq!(medium.matches("0px 0px 0px 1px").count(), 2, "{mode}: {medium}");
    }
}

#[test]
fn a_glass_level_becomes_a_utility_and_a_class() {
    let contexts = contexts("{}", None).unwrap();
    let tokens = web::tokens_css(&contexts);
    assert!(tokens.contains("--am-glass-high-blur: 16px;"));
    assert!(tokens.contains("--am-glass-high-saturate: 1.5;"));
    let theme = web::theme_css(&contexts);
    let utility = theme.split("@utility am-material-glass-high {").nth(1).unwrap();
    assert!(utility.contains(
        "backdrop-filter: blur(var(--am-glass-high-blur)) saturate(var(--am-glass-high-saturate)) brightness(var(--am-glass-high-brightness));"
    ));
    assert!(utility.contains("box-shadow: var(--am-glass-high-shadow);"));
    let doc = design_system::document(&contexts, &[]).unwrap();
    let css = design_system::tokens_css(&doc);
    assert!(css.contains(".am-material-glass-high {"));
    assert!(css.contains("--am-glass-high-fill: #00000026;"), "{css}");
    assert!(css.contains("--am-glass-high-fill: #ffffff26;"), "{css}");
}

#[test]
fn a_glass_level_needs_every_part() {
    let glass = r#"{ "glass": { "menu": { "fill": { "$type": "color",
      "$value": { "colorSpace": "srgb", "components": [1, 1, 1], "alpha": 0.05 } },
      "blur": { "$type": "number", "$value": 16 } } } }"#;
    let findings = checks::run(&contexts("{}", Some(glass)).unwrap());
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
    let contexts = contexts(READING, None).unwrap();
    let theme = web::theme_css(&contexts);
    assert!(theme.contains("--text-heading-24--letter-spacing: var(--am-typography-heading-24-letter-spacing);"));
    assert!(web::tokens_css(&contexts).contains("--am-typography-heading-24-letter-spacing: -0.96px;"));
    let doc = design_system::document(&contexts, &[]).unwrap();
    let css = design_system::tokens_css(&doc);
    let reading = css.split("[data-layer=\"reading\"] .am-typography-body {").nth(1).unwrap();
    assert!(reading.starts_with("\n  font-family: var(--font-sans);\n  font-size: 16px;"), "{reading}");
    assert!(reading.contains("letter-spacing: -0.2px;"), "{reading}");
    let values = rule(&css, "[data-layer=\"reading\"]");
    assert!(values.contains("--am-radius-card:") && !values.contains("--am-color-"), "{values}");
    assert!(css.contains("[data-layer=\"workspace\"] .am-typography-markdown-h1 {"));
}
