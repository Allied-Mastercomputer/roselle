//! The checks a token set must pass: contrast of every declared pair, coverage across contexts, the closed naming
//! scheme, component aliases, the CJK prose face, and glyph widths.

use std::fmt;

use am_tokens::colour::Srgb;
use serde_json::Value as Json;
use unicode_width::UnicodeWidthChar;

use crate::emit::Contexts;
use crate::{Token, TokenSet, Type, Value};

/// The top-level groups a token may live in; `app` is for the theme of an app, which sets its own parts there.
pub const TOP_LEVELS: [&str; 18] = [
    "primitive",
    "color",
    "typography",
    "radius",
    "border-width",
    "opacity",
    "ink",
    "elevation",
    "glass",
    "z",
    "motion",
    "density",
    "component",
    "look",
    "tui",
    "reading",
    "mobile",
    "app",
];

/// The categories of semantic colour (`color.<category>.…`).
pub const COLOUR_CATEGORIES: [&str; 17] = [
    "surface", "text", "line", "accent", "status", "diff", "gutter", "harness", "wordmark", "chart", "syntax",
    "markdown", "tool", "agent", "studio", "shimmer", "terminal",
];

/// How much contrast a pair needs (WCAG 2 AA).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Level {
    /// Body text: 4.5:1.
    Body,
    /// Large text: 3:1.
    Large,
    /// Parts of the interface (borders, icons, focus rings): 3:1.
    Ui,
}

impl Level {
    fn parse(name: &str) -> Option<Level> {
        match name {
            "body" => Some(Level::Body),
            "large" => Some(Level::Large),
            "ui" => Some(Level::Ui),
            _ => None,
        }
    }

    /// The smallest ratio that passes.
    #[must_use]
    pub fn min(self) -> f64 {
        match self {
            Level::Body => 4.5,
            Level::Large | Level::Ui => 3.0,
        }
    }

    /// The level's name in the source.
    #[must_use]
    pub fn name(self) -> &'static str {
        match self {
            Level::Body => "body",
            Level::Large => "large",
            Level::Ui => "ui",
        }
    }
}

/// One declared contrast pair measured in one context.
#[derive(Debug, Clone, PartialEq)]
pub struct Pair {
    /// The context (`light`, `dark`).
    pub context: &'static str,
    /// The foreground token.
    pub fg: String,
    /// The ground token.
    pub bg: String,
    /// What it needs.
    pub level: Level,
    /// The WCAG ratio.
    pub ratio: f64,
}

impl Pair {
    /// Whether the ratio meets the level.
    #[must_use]
    pub fn passes(&self) -> bool {
        self.ratio >= self.level.min()
    }
}

/// A problem with the token set.
#[derive(Debug, Clone, PartialEq)]
pub enum Finding {
    /// A pair below its level.
    Contrast(Pair),
    /// A contrast declaration that cannot be measured.
    BadPair {
        /// The token declaring it.
        path: String,
        /// What is wrong.
        why: &'static str,
    },
    /// A token present in one context and missing in another.
    Missing {
        /// The context lacking it.
        context: &'static str,
        /// The token.
        path: String,
    },
    /// A path outside the naming scheme.
    Naming {
        /// The token.
        path: String,
    },
    /// A component token that aliases a primitive.
    ComponentAlias {
        /// The component token.
        path: String,
        /// The primitive it aliases.
        target: String,
    },
    /// The prose role does not lead with a CJK face or lacks a generic fallback.
    Cjk {
        /// The token.
        path: String,
    },
    /// A glyph that is not one cell per character, or an ASCII fallback that is not ASCII.
    Glyph {
        /// The glyph set.
        name: String,
    },
    /// An app layer that changes a colour or terminal token: colour belongs to the core and its themes.
    LayerColour {
        /// The layer.
        layer: String,
        /// The token.
        path: String,
    },
    /// An app layer that adds a token the core lacks: a layer only overrides.
    LayerOnly {
        /// The layer.
        layer: String,
        /// The token.
        path: String,
    },
    /// A glass level missing a part, or with a part of the wrong type.
    Glass {
        /// The level (`glass.panel`).
        level: String,
        /// The part (`blur`).
        part: &'static str,
        /// The type the part must have.
        ty: &'static str,
    },
}

impl fmt::Display for Finding {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Finding::Contrast(p) => {
                write!(
                    f,
                    "{}: {} on {} is {:.2}:1, {} needs {}:1",
                    p.context,
                    p.fg,
                    p.bg,
                    p.ratio,
                    p.level.name(),
                    p.level.min()
                )
            }
            Finding::BadPair { path, why } => write!(f, "{path}: contrast pair {why}"),
            Finding::Missing { context, path } => write!(f, "{context}: {path} is missing"),
            Finding::Naming { path } => write!(f, "{path}: outside the naming scheme"),
            Finding::ComponentAlias { path, target } => write!(f, "{path} aliases the primitive {target}"),
            Finding::Cjk { path } => {
                write!(f, "{path}: the prose face must lead with a CJK family and end with a generic one")
            }
            Finding::Glyph { name } => write!(f, "glyph {name}: one cell per character, ASCII fallback in ASCII"),
            Finding::LayerColour { layer, path } => {
                write!(f, "layer {layer}: changes {path}; colour belongs to the core and its themes")
            }
            Finding::LayerOnly { layer, path } => write!(f, "layer {layer}: adds {path}, which the core lacks"),
            Finding::Glass { level, part, ty } => write!(f, "{level}: needs a {part} of type {ty}"),
        }
    }
}

/// The sRGB colour of a colour token.
fn srgb(token: &Token) -> Option<Srgb> {
    match &token.value {
        Value::Color(c) => Some(c.oklch.to_srgb()),
        _ => None,
    }
}

/// Every declared pair (`$extensions.allied.contrast`) measured in `set`, and the declarations that cannot be.
pub fn pairs(context: &'static str, set: &TokenSet) -> (Vec<Pair>, Vec<Finding>) {
    let (mut pairs, mut bad) = (Vec::new(), Vec::new());
    for token in set.iter() {
        let Some(list) = token.extension("allied").and_then(|a| a.get("contrast")).and_then(Json::as_array) else {
            continue;
        };
        for entry in list {
            let on = entry.get("on").and_then(Json::as_str);
            let level = entry.get("level").and_then(Json::as_str).and_then(Level::parse);
            let (Some(on), Some(level)) = (on, level) else {
                bad.push(Finding::BadPair {
                    path: token.path.clone(),
                    why: "needs on and a level of body, large or ui",
                });
                continue;
            };
            let (Some(fg), Some(bg)) = (srgb(token), set.get(on).and_then(srgb)) else {
                bad.push(Finding::BadPair { path: token.path.clone(), why: "names a token that is no colour" });
                continue;
            };
            pairs.push(Pair { context, fg: token.path.clone(), bg: on.to_owned(), level, ratio: fg.contrast(bg) });
        }
    }
    (pairs, bad)
}

fn segment_ok(segment: &str) -> bool {
    !segment.is_empty() && segment.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')
}

fn naming(set: &TokenSet) -> Vec<Finding> {
    set.iter()
        .filter(|t| {
            let mut parts = t.path.split('.');
            let top = parts.next().unwrap_or_default();
            let category_ok =
                top != "color" || t.path.split('.').nth(1).is_some_and(|c| COLOUR_CATEGORIES.contains(&c));
            !TOP_LEVELS.contains(&top) || !category_ok || !t.path.split('.').all(segment_ok)
        })
        .map(|t| Finding::Naming { path: t.path.clone() })
        .collect()
}

fn component_aliases(set: &TokenSet) -> Vec<Finding> {
    set.under("component")
        .filter_map(|t| {
            let target = t.alias.as_deref()?;
            target
                .starts_with("primitive.")
                .then(|| Finding::ComponentAlias { path: t.path.clone(), target: target.to_owned() })
        })
        .collect()
}

/// Family names that carry CJK glyphs.
const CJK_MARKS: [&str; 10] = [" SC", " TC", " JP", " KR", "CJK", "Han ", "Songti", "SimSun", "YaHei", "PingFang"];

/// Generic families that end a fallback chain.
const GENERIC: [&str; 4] = ["serif", "sans-serif", "monospace", "system-ui"];

fn cjk(set: &TokenSet) -> Vec<Finding> {
    let Some(prose) = set.get("typography.prose") else {
        return vec![Finding::Cjk { path: "typography.prose".to_owned() }];
    };
    let Value::Typography(t) = &prose.value else {
        return vec![Finding::Cjk { path: prose.path.clone() }];
    };
    let first = t.font_family.first().map_or("", String::as_str);
    let last = t.font_family.last().map_or("", String::as_str);
    if CJK_MARKS.iter().any(|m| first.contains(m)) && GENERIC.contains(&last) {
        Vec::new()
    } else {
        vec![Finding::Cjk { path: prose.path.clone() }]
    }
}

fn glyphs(set: &TokenSet) -> Vec<Finding> {
    let Some(list) = set.group_extension("tui.glyph", "allied").and_then(|a| a.get("glyphs")).and_then(Json::as_object)
    else {
        return vec![Finding::Glyph { name: "tui.glyph".to_owned() }];
    };
    list.iter()
        .filter(|(_, g)| {
            let unicode = g.get("unicode").and_then(Json::as_str).unwrap_or_default();
            let ascii = g.get("ascii").and_then(Json::as_str).unwrap_or_default();
            unicode.is_empty()
                || ascii.is_empty()
                || !unicode.chars().all(|c| c.width() == Some(1))
                || !ascii.chars().all(|c| c.is_ascii_graphic() || c == ' ')
        })
        .map(|(name, _)| Finding::Glyph { name: name.clone() })
        .collect()
}

/// The parts of a glass level and the type each must have.
pub const GLASS_PARTS: [(&str, Type); 6] = [
    ("fill", Type::Color),
    ("border", Type::Color),
    ("blur", Type::Dimension),
    ("saturate", Type::Number),
    ("brightness", Type::Number),
    ("shadow", Type::Shadow),
];

fn glass(set: &TokenSet) -> Vec<Finding> {
    let mut out = Vec::new();
    for level in crate::emit::web::glass_levels(set) {
        for (part, ty) in GLASS_PARTS {
            if set.get(&format!("glass.{level}.{part}")).is_none_or(|t| t.ty != ty) {
                out.push(Finding::Glass { level: format!("glass.{level}"), part, ty: ty.name() });
            }
        }
    }
    out
}

fn layers(contexts: &Contexts) -> Vec<Finding> {
    let mut out = Vec::new();
    for (layer, set) in &contexts.layers {
        for token in set.iter() {
            let Some(core) = contexts.light.get(&token.path) else {
                out.push(Finding::LayerOnly { layer: layer.clone(), path: token.path.clone() });
                continue;
            };
            let colour = matches!(token.ty, Type::Color) || token.path.starts_with("tui.");
            if colour && (core.value != token.value || core.alias != token.alias) {
                out.push(Finding::LayerColour { layer: layer.clone(), path: token.path.clone() });
            }
        }
    }
    out
}

fn coverage(contexts: &[(&'static str, &TokenSet)]) -> Vec<Finding> {
    let mut out = Vec::new();
    for (context, set) in contexts {
        for (_, other) in contexts {
            for token in other.iter() {
                if set.get(&token.path).is_none()
                    && !out.iter().any(
                        |f| matches!(f, Finding::Missing { path, context: c } if path == &token.path && c == context),
                    )
                {
                    out.push(Finding::Missing { context, path: token.path.clone() });
                }
            }
        }
    }
    out
}

/// The truecolor a terminal draws a colour token in: its kept terminal value, else its colour.
fn terminal_srgb(set: &TokenSet, token: &Token) -> Option<Srgb> {
    match crate::emit::rust::kept_term(set, token) {
        Ok(Some((truecolor, _))) => Srgb::from_paint(truecolor),
        _ => srgb(token),
    }
}

/// Every declared pair measured on the terminal's truecolor values, in the light and dark contexts. These are reported
/// (the reference page lists them), never findings: the kept terminal tables change only with the TUI's own rework.
#[must_use]
pub fn terminal_pairs(contexts: &Contexts) -> Vec<Pair> {
    let mut out = Vec::new();
    for (context, set) in [("light terminal", &contexts.light), ("dark terminal", &contexts.dark)] {
        for pair in pairs(context, set).0 {
            let (Some(fg), Some(bg)) = (set.get(&pair.fg), set.get(&pair.bg)) else {
                continue;
            };
            if let (Some(fg), Some(bg)) = (terminal_srgb(set, fg), terminal_srgb(set, bg)) {
                out.push(Pair { ratio: fg.contrast(bg), ..pair });
            }
        }
    }
    out
}

/// Every pair measured in the light and dark contexts.
#[must_use]
pub fn all_pairs(contexts: &Contexts) -> Vec<Pair> {
    let mut out = pairs("light", &contexts.light).0;
    out.extend(pairs("dark", &contexts.dark).0);
    out
}

/// Every finding for the set in its four contexts.
#[must_use]
pub fn run(contexts: &Contexts) -> Vec<Finding> {
    let named: [(&'static str, &TokenSet); 4] = [
        ("light", &contexts.light),
        ("dark", &contexts.dark),
        ("light compact", &contexts.light_compact),
        ("dark compact", &contexts.dark_compact),
    ];
    let mut out = coverage(&named);
    for (context, set) in [("light", &contexts.light), ("dark", &contexts.dark)] {
        let (pairs, bad) = pairs(context, set);
        out.extend(bad);
        out.extend(pairs.into_iter().filter(|p| !p.passes()).map(Finding::Contrast));
    }
    out.extend(naming(&contexts.light));
    out.extend(component_aliases(&contexts.light));
    out.extend(cjk(&contexts.light));
    out.extend(glyphs(&contexts.light));
    out.extend(glass(&contexts.light));
    out.extend(layers(contexts));
    out
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn set(tree: &Json) -> TokenSet {
        TokenSet::read(tree).unwrap()
    }

    #[test]
    fn pairs_measure_and_judge() {
        let s = set(&json!({ "color": { "$type": "color",
            "surface": { "ground": { "$value": { "colorSpace": "oklch", "components": [1, 0, 0] } } },
            "text": {
                "primary": { "$value": { "colorSpace": "oklch", "components": [0, 0, 0] },
                             "$extensions": { "allied": { "contrast": [ { "on": "color.surface.ground", "level": "body" } ] } } },
                "faint": { "$value": { "colorSpace": "oklch", "components": [0.9, 0, 0] },
                           "$extensions": { "allied": { "contrast": [ { "on": "color.surface.ground", "level": "ui" },
                                                                    { "on": "color.nothing", "level": "ui" } ] } } } } } }));
        let (pairs, bad) = pairs("light", &s);
        assert_eq!(pairs.len(), 2);
        assert!(pairs[0].passes() && (pairs[0].ratio - 21.0).abs() < 1e-6);
        assert!(!pairs[1].passes());
        assert_eq!(bad.len(), 1);
    }

    #[test]
    fn names_components_cjk_and_glyphs_are_checked() {
        let s = set(&json!({
            "primitive": { "space": { "$type": "number", "4": { "$value": 4 } } },
            "color": { "$type": "color", "paint": { "x": { "$value": { "colorSpace": "oklch", "components": [0, 0, 0] } } } },
            "component": { "card": { "pad": { "$value": "{primitive.space.4}" } } },
            "Bad": { "$type": "number", "x": { "$value": 1 } },
            "typography": { "prose": { "$type": "typography", "$value": { "fontFamily": ["Georgia", "serif"],
                "fontSize": { "value": 18, "unit": "px" }, "fontWeight": 400, "letterSpacing": { "value": 0, "unit": "px" }, "lineHeight": 1.8 } } },
            "tui": { "glyph": { "$extensions": { "allied": { "glyphs": { "wide": { "unicode": "中", "ascii": "#" }, "ok": { "unicode": "•", "ascii": "*" } } } } } }
        }));
        let naming = naming(&s);
        assert_eq!(naming.len(), 2, "{naming:?}");
        assert_eq!(component_aliases(&s).len(), 1);
        assert_eq!(cjk(&s).len(), 1);
        assert_eq!(glyphs(&s), vec![Finding::Glyph { name: "wide".to_owned() }]);
    }
}
