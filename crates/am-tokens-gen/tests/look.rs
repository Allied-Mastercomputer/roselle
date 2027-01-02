//! What an app's theme sets for single components.

use std::path::Path;

use am_tokens_gen::emit::{app_theme, rust::ThemeNames};
use am_tokens_gen::{Error, MapLoader};

const NAMES: ThemeNames = ThemeNames { name: "paper", ..ThemeNames::NEUTRAL };

fn themed(light: &str, dark: &str) -> Result<(String, String), Error> {
    let files = MapLoader::default().with("light.json", light).with("dark.json", dark);
    app_theme(&NAMES, &files, Path::new("light.json"), Path::new("dark.json")).map(|t| (t.css, t.dart))
}

#[test]
fn a_look_reaches_css_and_dart_and_only_where_it_is_set() {
    let (css, dart) = themed(
        r#"{ "look": {
            "tabs": { "height": { "$value": { "value": 36, "unit": "px" } } },
            "segmented": { "outline-width": { "$value": { "value": 1, "unit": "px" } } },
            "list-row": { "title": { "$value": "{typography.label-14}" } },
            "bottom-sheet": { "enter": { "$value": "{motion.fade}" } } } }"#,
        r#"{ "look": { "segmented": { "outline-width": { "$value": { "value": 0, "unit": "px" } } } } }"#,
    )
    .unwrap();
    let (day, night) = css.split_once("[data-theme=\"paper\"].dark").unwrap();
    assert!(day.contains("--am-look-tabs-height: 36px;"));
    assert!(day.contains("--am-look-list-row-title-font-size: var(--am-typography-label-14-font-size);"));
    assert!(!day.contains("--am-look-tabs-padding"), "what the theme leaves alone is not written");
    assert!(night.contains("--am-look-tabs-height: 36px;"), "the dark file lies over the light one");
    assert!(
        night.contains("--am-look-segmented-outline-width: initial;"),
        "back at the default on dark, so the light value is taken back"
    );
    assert!(css.contains("prefers-reduced-motion") && css.contains("--am-look-bottom-sheet-enter-duration: 0ms;"));
    let (day, night) = dart.split_once("paperDark").unwrap();
    assert!(day.contains("tabs: AlliedTabsLook(\n      height: 36,"));
    assert!(day.contains("enter: AlliedTransition("));
    assert!(dart.contains("import 'dart:ui' show Brightness;"), "the file compiles alone");
    assert!(dart.contains("package:flutter/animation.dart"));
    assert!(night.contains("height: 36") && !night.contains("AlliedSegmentedLook"));
}

#[test]
fn a_text_style_of_a_look_has_the_size_of_a_phone() {
    let theme = r#"{ "look": { "tabs": { "label": { "$value": "{typography.body}" } } } }"#;
    let (_, dart) = themed(theme, theme).unwrap();
    assert!(dart.contains("label: TextStyle(") && dart.contains("fontSize: 16,"));
}

#[test]
fn a_theme_without_looks_writes_none() {
    let (css, dart) = themed("{}", "{}").unwrap();
    assert!(!css.contains("--am-look-") && !dart.contains("look:"));
}

#[test]
fn an_unknown_look_is_refused() {
    let theme =
        r#"{ "look": { "tabs": { "hight": { "$type": "dimension", "$value": { "value": 36, "unit": "px" } } } } }"#;
    let error = themed(theme, theme).unwrap_err().to_string();
    assert!(error.contains("look.tabs.hight"), "{error}");
}

#[test]
fn the_parts_of_an_app_become_constants() {
    let light = r#"{ "app": { "$type": "dimension", "story-row": {
        "cover-width": { "$value": { "value": 67.5, "unit": "px" }, "$description": "The cover." },
        "gap": { "$value": "{density.inset}" } } } }"#;
    let (css, dart) = themed(light, "{}").unwrap();
    assert!(dart.contains("abstract final class PaperParts {"), "{dart}");
    assert!(dart.contains("  /// The cover.") && dart.contains("static const double storyRowCoverWidth = 67.5;"));
    assert!(dart.contains("static const double storyRowGap = 8;"));
    assert!(css.contains("--am-app-story-row-cover-width: 67.5px;"), "{css}");
    let night =
        r#"{ "app": { "story-row": { "gap": { "$type": "dimension", "$value": { "value": 3, "unit": "px" } } } } }"#;
    assert!(themed(light, night).unwrap_err().to_string().contains("app.story-row.gap"));
}
