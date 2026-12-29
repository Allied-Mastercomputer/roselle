//! The design-system outputs in `design/design-system/`: `tokens.json`, the tokens as flat lists (colours and shadows
//! per theme, type styles, spacing with its compact value, radius, border width, layout sizes, durations and
//! easings, and the font faces in `fonts/`), and `tokens.css`, the custom properties and font faces that list compiles
//! to. With the hand-written `README.md` and cover in the same folder they form a browsable design system that tools
//! read and design with.

use std::fmt::Write as _;

use serde_json::{json, Map, Value as Json};

use super::web::{
    bezier, colour, dimension, duration, families, glass_class, glass_levels, glass_rules, number, var_name,
};
use super::Contexts;
use crate::{Color, Error, Shadow, Token, TokenSet, Value};

/// The most themes a design-system document shows.
pub const MAX_THEMES: usize = 8;

/// The shared themes the design tool shows when the set has them, each with whether its light ground is shown beside
/// its dark one. The rest stay in the token set; the tool keeps room for the themes of each app.
const SHOWN: [(&str, bool); 2] = [("github", false), ("steel", true)];

/// The first line of `tokens.css`, which names the file it is compiled from.
const CSS_HEADER: &str = "/* Allied Design System — generated from tokens.json */\n";

/// The font faces the design system ships in `fonts/`, from the repository root; `pnpm design-system` in
/// `design/storybook` writes the list and the files from the font packages.
pub const FONTS: &str = "crates/am-tokens-gen/fonts.json";

/// A font face in `fonts/`: one file of a family, with the weights and characters it covers.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Face {
    /// The family name the stacks use (`Inter`).
    pub family: String,
    /// The file's name in `fonts/`.
    pub file: String,
    /// The weight descriptor (`100 900` for a variable face).
    pub weight: String,
    /// `normal` or `italic`.
    pub style: String,
    /// The characters it covers (`U+0000-00FF, U+0131`), or all.
    pub unicode_range: Option<String>,
}

/// The faces listed in the text of `fonts.json` (`{"faces": [{family, file, weight, style, unicodeRange?}]}`).
///
/// # Errors
/// The text is not JSON of that shape.
pub fn faces(text: &str) -> Result<Vec<Face>, Error> {
    let bad = |what: &str| Error::Emit { what: format!("{FONTS}: {what}") };
    let json: Json = serde_json::from_str(text).map_err(|source| Error::Json { file: FONTS.to_owned(), source })?;
    let list = json.get("faces").and_then(Json::as_array).ok_or_else(|| bad("no faces list"))?;
    list.iter()
        .map(|face| {
            let field = |key: &str| face.get(key).and_then(Json::as_str).map(str::to_owned);
            let need = |key: &str| field(key).ok_or_else(|| bad(&format!("a face without {key}")));
            Ok(Face {
                family: need("family")?,
                file: need("file")?,
                weight: need("weight")?,
                style: need("style")?,
                unicode_range: field("unicodeRange"),
            })
        })
        .collect()
}

/// A token with one value.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Listed {
    /// The custom property without its dashes (`am-density-inset`).
    pub name: String,
    /// The CSS value.
    pub value: String,
    /// When to use it.
    pub usage: String,
}

/// A token with one value per theme, in theme order.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Themed {
    /// The custom property without its dashes.
    pub name: String,
    /// The CSS value in each theme.
    pub values: Vec<String>,
    /// When to use it.
    pub usage: String,
}

/// A text style: one typography role.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Style {
    /// The class name (`am-typography-body`).
    pub name: String,
    /// The key of its family stack (`sans`).
    pub family: String,
    /// Font size.
    pub size: String,
    /// Font weight.
    pub weight: u16,
    /// Line height, unitless.
    pub line_height: String,
    /// Letter spacing.
    pub letter_spacing: String,
    /// When to use it.
    pub usage: String,
}

/// What one app layer changes against the core, as `tokens.css` writes it under `[data-layer]`.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Layer {
    /// The layer's name (`reading`).
    pub name: String,
    /// The single-value tokens it changes, as custom properties.
    pub values: Vec<Listed>,
    /// The text styles it changes, whole.
    pub styles: Vec<Style>,
}

/// A family of single-value tokens, under its key in `tokens.json`.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Family {
    /// The key (`spacing`, `borderWidth`).
    pub key: &'static str,
    /// A note on the whole family.
    pub note: Option<&'static str>,
    /// Its tokens.
    pub tokens: Vec<Listed>,
}

/// Everything `tokens.json` and `tokens.css` hold.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Document {
    /// Each theme's id and display name: neutral light and dark, then the dark ground of each shared theme.
    pub themes: Vec<(String, String)>,
    /// The semantic colours.
    pub colours: Vec<Themed>,
    /// The elevations.
    pub shadows: Vec<Themed>,
    /// Every part of every glass level, per theme; `tokens.css` only, the list format has no glass family.
    pub glass: Vec<Themed>,
    /// The glass levels, by name.
    pub glass_levels: Vec<String>,
    /// What each app layer changes: its name, the single-value tokens and the text styles that differ from the core.
    pub layers: Vec<Layer>,
    /// The family stacks by key.
    pub stacks: Vec<(String, String)>,
    /// The text styles by group name, with the group's stack key.
    pub groups: Vec<(String, String, Vec<Style>)>,
    /// Spacing, radius and the other single-value families.
    pub families: Vec<Family>,
    /// The font faces in `fonts/`.
    pub fonts: Vec<Face>,
}

/// The custom property of a path without its leading dashes.
/// A font family list as CSS: names quoted, generic families bare.
fn font_stack(names: &[String]) -> String {
    names
        .iter()
        .map(|n| {
            if ["serif", "sans-serif", "monospace", "system-ui"].contains(&n.as_str()) {
                n.clone()
            } else {
                format!("\"{n}\"")
            }
        })
        .collect::<Vec<_>>()
        .join(", ")
}

fn bare(path: &str) -> String {
    var_name(path).trim_start_matches('-').to_owned()
}

/// A token's usage: its description, or its path read as words (`density.padding-x` gives `Density: padding x.`).
fn usage(token: &Token) -> String {
    if let Some(description) = &token.description {
        return description.clone();
    }
    let mut parts = token.path.split('.');
    let group = parts.next().unwrap_or_default();
    let mut words: Vec<String> = parts.map(|p| p.replace('-', " ")).collect();
    let head = capitalised(group);
    if words.is_empty() {
        return format!("{head}.");
    }
    if group == "color" {
        let sub = words.remove(0);
        return format!("{}: {}.", capitalised(&sub), if words.is_empty() { sub.clone() } else { words.join(" ") });
    }
    format!("{head}: {}.", words.join(" "))
}

fn capitalised(word: &str) -> String {
    match word.split_at_checked(1) {
        Some((first, rest)) => format!("{}{rest}", first.to_uppercase()),
        None => String::new(),
    }
}

/// A theme name as a title (`tokyo-night` gives `Tokyo Night`).
fn title(name: &str) -> String {
    name.split('-').map(capitalised).collect::<Vec<_>>().join(" ")
}

/// A colour as the document writes it: `oklch()` when opaque, `#rrggbbaa` with alpha (the list format takes plain
/// function arguments only).
#[must_use]
pub fn colour_value(color: &Color) -> String {
    if color.alpha >= 1.0 {
        return colour(color);
    }
    let (r, g, b) = color.oklch.to_srgb().to_u8();
    #[allow(clippy::cast_possible_truncation, clippy::cast_sign_loss, reason = "clamped to 0–255 and rounded")]
    let alpha = (color.alpha.clamp(0.0, 1.0) * 255.0).round() as u8;
    format!("#{r:02x}{g:02x}{b:02x}{alpha:02x}")
}

fn shadow_value(layers: &[Shadow]) -> String {
    layers
        .iter()
        .map(|s| {
            let inset = if s.inset { "inset " } else { "" };
            format!(
                "{inset}{} {} {} {} {}",
                dimension(s.offset_x),
                dimension(s.offset_y),
                dimension(s.blur),
                dimension(s.spread),
                colour_value(&s.color)
            )
        })
        .collect::<Vec<_>>()
        .join(", ")
}

/// The value of `path` in every theme, through `show`; a theme without it is an error.
fn per_theme(themes: &[&TokenSet], path: &str, show: impl Fn(&Value) -> Option<String>) -> Result<Vec<String>, Error> {
    themes
        .iter()
        .map(|set| {
            set.get(path)
                .and_then(|t| show(&t.value))
                .ok_or_else(|| Error::Emit { what: format!("the design system needs {path} in every theme") })
        })
        .collect()
}

fn single(set: &TokenSet, group: &str) -> Vec<Listed> {
    set.under(group)
        .filter_map(|t| {
            let value = match &t.value {
                Value::Dimension(d) => dimension(*d),
                Value::Number(n) => number(*n),
                Value::FontFamily(names) => font_stack(names),
                _ => return None,
            };
            Some(Listed { name: bare(&t.path), value, usage: usage(t) })
        })
        .collect()
}

/// The document of the neutral contexts `base` and the shared themes, each by name.
pub fn document(base: &Contexts, shared: &[(String, Contexts)]) -> Result<Document, Error> {
    let mut themes =
        vec![("light".to_owned(), "Neutral light".to_owned()), ("dark".to_owned(), "Neutral dark".to_owned())];
    let mut sets = vec![&base.light, &base.dark];
    for (shown, with_light) in SHOWN {
        let Some((name, contexts)) = shared.iter().find(|(name, _)| name == shown) else { continue };
        if with_light {
            themes.push((format!("{name}-light"), format!("{} light", title(name))));
            sets.push(&contexts.light);
        }
        themes.push((format!("{name}-dark"), format!("{} dark", title(name))));
        sets.push(&contexts.dark);
    }
    if themes.len() > MAX_THEMES {
        return Err(Error::Emit {
            what: format!("the design system shows {MAX_THEMES} themes at most, the set has {}", themes.len()),
        });
    }
    let set = &base.light;
    let colours = set
        .under("color")
        .chain(set.under("reading"))
        .chain(set.under("ink"))
        .filter(|t| matches!(t.value, Value::Color(_)))
        .map(|t| {
            let values = per_theme(&sets, &t.path, |v| match v {
                Value::Color(c) => Some(colour_value(c)),
                _ => None,
            })?;
            Ok(Themed { name: bare(&t.path), values, usage: usage(t) })
        })
        .collect::<Result<Vec<_>, Error>>()?;
    let shadows = set
        .under("elevation")
        .chain(set.under("ink").filter(|t| matches!(t.value, Value::Shadow(_))))
        .map(|t| {
            let values = per_theme(&sets, &t.path, |v| match v {
                Value::Shadow(s) => Some(shadow_value(s)),
                _ => None,
            })?;
            Ok(Themed { name: bare(&t.path), values, usage: usage(t) })
        })
        .collect::<Result<Vec<_>, Error>>()?;
    let glass = glass_parts(set, &sets)?;
    let (stacks, groups) = typography(set)?;
    let families = listed_families(base);
    let layers = base
        .layers
        .iter()
        .map(|(name, layer)| {
            let over = Contexts { light: layer.clone(), layers: Vec::new(), ..base.clone() };
            Ok(layer_changes(name, &families, &groups, &document(&over, shared)?))
        })
        .collect::<Result<Vec<_>, Error>>()?;
    Ok(Document {
        themes,
        colours,
        shadows,
        glass,
        glass_levels: glass_levels(set),
        layers,
        stacks,
        groups,
        families,
        fonts: Vec::new(),
    })
}

/// The single-value families the design system lists: spacing (with its compact value), shape, layout, motion,
/// reading and mobile.
fn listed_families(base: &Contexts) -> Vec<Family> {
    let set = &base.light;
    let spacing = set
        .under("density")
        .filter_map(|t| {
            let Value::Dimension(d) = &t.value else { return None };
            let mut usage = usage(t);
            if let Some(Value::Dimension(compact)) = base.light_compact.get(&t.path).map(|c| &c.value) {
                if compact != d {
                    let _ = write!(usage, " Compact: {}.", dimension(*compact));
                }
            }
            Some(Listed { name: bare(&t.path), value: dimension(*d), usage })
        })
        .collect();
    let (durations, easings) = motion(set);
    let (windows, layout) = single(set, "component").into_iter().partition(|t: &Listed| t.name.contains("window-"));
    vec![
        Family {
            key: "spacing",
            note: Some("Comfortable density; each usage gives the compact value."),
            tokens: spacing,
        },
        Family { key: "radius", note: None, tokens: single(set, "radius") },
        Family { key: "borderWidth", note: None, tokens: single(set, "border-width") },
        Family { key: "opacity", note: None, tokens: single(set, "opacity") },
        Family {
            key: "ink",
            note: Some("What is drawn into a picture or a video, beside its colours; the same in every theme."),
            tokens: single(set, "ink"),
        },
        Family { key: "layout", note: Some("Fixed sizes of shared app chrome."), tokens: layout },
        Family { key: "window", note: Some("The first size of a desktop window, by what it is for."), tokens: windows },
        Family {
            key: "duration",
            note: Some("Every duration is 0ms under prefers-reduced-motion."),
            tokens: durations,
        },
        Family { key: "easing", note: None, tokens: easings },
        Family {
            key: "reading",
            note: Some("What a reader changes while reading; numbers in ems are relative to the text size."),
            tokens: single(set, "reading"),
        },
        Family {
            key: "mobile",
            note: Some(
                "What a phone app adds: window classes, touch, rows, bars, sheets and margins; the mobile layer sets the \
                 touch control height and the larger text.",
            ),
            tokens: single(set, "mobile"),
        },
    ]
}

/// The motion tokens as durations, delays and easings.
fn motion(set: &TokenSet) -> (Vec<Listed>, Vec<Listed>) {
    let mut durations = Vec::new();
    let mut easings = Vec::new();
    for token in set.under("motion") {
        if let Value::Transition(t) = &token.value {
            let name = bare(&token.path);
            let what = usage(token);
            let what = what.trim_end_matches('.');
            durations.push(Listed {
                name: format!("{name}-duration"),
                value: duration(t.duration),
                usage: format!("{what}: duration."),
            });
            durations.push(Listed {
                name: format!("{name}-delay"),
                value: duration(t.delay),
                usage: format!("{what}: delay."),
            });
            easings.push(Listed {
                name: format!("{name}-easing"),
                value: bezier(t.timing),
                usage: format!("{what}: easing."),
            });
        }
    }
    (durations, easings)
}

/// Every part of every glass level, valued per theme.
fn glass_parts(set: &TokenSet, sets: &[&TokenSet]) -> Result<Vec<Themed>, Error> {
    set.under("glass")
        .map(|t| {
            let values = per_theme(sets, &t.path, |v| match v {
                Value::Color(c) => Some(colour_value(c)),
                Value::Shadow(s) => Some(shadow_value(s)),
                Value::Dimension(d) => Some(dimension(*d)),
                Value::Number(n) => Some(number(*n)),
                _ => None,
            })?;
            Ok(Themed { name: bare(&t.path), values, usage: usage(t) })
        })
        .collect()
}

/// What the document of a layer (`over`) changes against the core's families and text style groups.
fn layer_changes(name: &str, families: &[Family], groups: &[(String, String, Vec<Style>)], over: &Document) -> Layer {
    let core: Vec<&Listed> = families.iter().flat_map(|f| &f.tokens).collect();
    let values = over.families.iter().flat_map(|f| &f.tokens).filter(|t| !core.contains(t)).cloned().collect();
    let core: Vec<&Style> = groups.iter().flat_map(|(_, _, s)| s).collect();
    let styles = over.groups.iter().flat_map(|(_, _, s)| s).filter(|s| !core.contains(s)).cloned().collect();
    Layer { name: name.to_owned(), values, styles }
}

/// The family stacks (sans from the body role, serif from prose, mono from code) and the text styles grouped by them.
#[allow(clippy::type_complexity, reason = "the two lists are only built together here")]
fn typography(set: &TokenSet) -> Result<(Vec<(String, String)>, Vec<(String, String, Vec<Style>)>), Error> {
    let stack = |role: &str| match set.get(&format!("typography.{role}")).map(|t| &t.value) {
        Some(Value::Typography(t)) => Ok(families(&t.font_family)),
        _ => Err(Error::Emit { what: format!("the design system reads typography.{role}, which is no typography") }),
    };
    let stacks = vec![
        ("sans".to_owned(), stack("body")?),
        ("serif".to_owned(), stack("prose")?),
        ("mono".to_owned(), stack("code")?),
    ];
    let mut groups: Vec<(String, String, Vec<Style>)> =
        stacks.iter().map(|(key, _)| (capitalised(key), key.clone(), Vec::new())).collect();
    for token in set.under("typography") {
        let Value::Typography(t) = &token.value else { continue };
        let stack = families(&t.font_family);
        let Some(i) = stacks.iter().position(|(_, s)| *s == stack) else {
            return Err(Error::Emit { what: format!("{} uses a family stack no role names", token.path) });
        };
        groups[i].2.push(Style {
            name: bare(&token.path),
            family: stacks[i].0.clone(),
            size: dimension(t.font_size),
            weight: t.font_weight,
            line_height: number(t.line_height),
            letter_spacing: dimension(t.letter_spacing),
            usage: usage(token),
        });
    }
    groups.retain(|(_, _, styles)| !styles.is_empty());
    Ok((stacks, groups))
}

fn themed_json(ids: &[(String, String)], token: &Themed) -> Json {
    let values: Map<String, Json> = ids.iter().zip(&token.values).map(|((id, _), v)| (id.clone(), json!(v))).collect();
    json!({ "name": token.name, "value": values, "usage": token.usage })
}

/// `tokens.json`: the document as the design-system list format.
pub fn tokens_json(doc: &Document, version: &str) -> Result<String, Error> {
    let mut root = Map::new();
    root.insert("version".to_owned(), json!(1));
    root.insert(
        "meta".to_owned(),
        json!({
            "source": "github",
            "repo": "Allied-Mastercomputer/roselle",
            "ref": format!("v{version}"),
            "package": "design/design-system",
            "paths": { "tokens": ["crates/am-tokens-gen/tokens"] }
        }),
    );
    root.insert(
        "color".to_owned(),
        json!({
            "themes": doc.themes.iter().map(|(id, name)| json!({ "id": id, "name": name })).collect::<Vec<_>>(),
            "tokens": doc.colours.iter().map(|t| themed_json(&doc.themes, t)).collect::<Vec<_>>(),
        }),
    );
    let styles = |styles: &[Style]| -> Vec<Json> {
        styles
            .iter()
            .map(|s| {
                json!({
                    "name": s.name,
                    "family": s.family,
                    "fontSize": s.size,
                    "fontWeight": s.weight,
                    "lineHeight": s.line_height,
                    "letterSpacing": s.letter_spacing,
                    "usage": s.usage,
                })
            })
            .collect()
    };
    root.insert(
        "type".to_owned(),
        json!({
            "fonts": doc.fonts.iter().map(face_json).collect::<Vec<_>>(),
            "families": doc.stacks.iter().map(|(k, v)| (k.clone(), json!(v))).collect::<Map<_, _>>(),
            "groups": doc.groups.iter().map(|(name, family, s)| json!({ "name": name, "family": family, "styles": styles(s) })).collect::<Vec<_>>(),
        }),
    );
    root.insert(
        "shadow".to_owned(),
        json!({ "tokens": doc.shadows.iter().map(|t| themed_json(&doc.themes, t)).collect::<Vec<_>>() }),
    );
    for family in &doc.families {
        let mut object = Map::new();
        if let Some(note) = family.note {
            object.insert("note".to_owned(), json!(note));
        }
        let tokens: Vec<Json> =
            family.tokens.iter().map(|t| json!({ "name": t.name, "value": t.value, "usage": t.usage })).collect();
        object.insert("tokens".to_owned(), Json::Array(tokens));
        root.insert(family.key.to_owned(), Json::Object(object));
    }
    let mut out = serde_json::to_string_pretty(&Json::Object(root))
        .map_err(|e| Error::Emit { what: format!("tokens.json: {e}") })?;
    out.push('\n');
    Ok(out)
}

/// A face as `tokens.json` lists it.
fn face_json(face: &Face) -> Json {
    let mut object = Map::new();
    object.insert("family".to_owned(), json!(face.family));
    object.insert("file".to_owned(), json!(face.file));
    object.insert("weight".to_owned(), json!(face.weight));
    object.insert("style".to_owned(), json!(face.style));
    if let Some(range) = &face.unicode_range {
        object.insert("unicodeRange".to_owned(), json!(range));
    }
    Json::Object(object)
}

/// `tokens.css`: a font face per file in `fonts/`, the first theme on `:root` and under its id, each further theme
/// under its id, the single-value families and the family stacks on `:root`, and a class per text style.
#[must_use]
pub fn tokens_css(doc: &Document) -> String {
    let mut out = CSS_HEADER.to_owned();
    for face in &doc.fonts {
        let _ = write!(
            out,
            "\n@font-face {{\n  font-family: \"{}\";\n  font-style: {};\n  font-weight: {};\n  font-display: swap;\n  src: url(\"fonts/{}\") format(\"woff2\");\n",
            face.family, face.style, face.weight, face.file
        );
        if let Some(range) = &face.unicode_range {
            let _ = writeln!(out, "  unicode-range: {range};");
        }
        out.push_str("}\n");
    }
    for (i, (id, _)) in doc.themes.iter().enumerate() {
        let selector = if i == 0 { format!(":root, [data-theme=\"{id}\"]") } else { format!("[data-theme=\"{id}\"]") };
        let _ = writeln!(out, "\n{selector} {{");
        // a dark theme is `dark` or `<name>-dark`; `only` keeps a forced dark mode off a light one
        let scheme = if id == "dark" || id.ends_with("-dark") { "dark" } else { "only light" };
        let _ = writeln!(out, "  color-scheme: {scheme};");
        for token in doc.colours.iter().chain(&doc.shadows).chain(&doc.glass) {
            let _ = writeln!(out, "  --{}: {};", token.name, token.values[i]);
        }
        out.push_str("}\n");
    }
    out.push_str("\n:root {\n");
    for token in doc.families.iter().flat_map(|f| &f.tokens) {
        let _ = writeln!(out, "  --{}: {};", token.name, token.value);
    }
    for (key, stack) in &doc.stacks {
        let _ = writeln!(out, "  --font-{key}: {stack};");
    }
    out.push_str("}\n");
    for style in doc.groups.iter().flat_map(|(_, _, s)| s) {
        let _ = write!(
            out,
            "\n.{} {{\n  font-family: var(--font-{});\n  font-size: {};\n  font-weight: {};\n  line-height: {};\n  letter-spacing: {};\n}}\n",
            style.name, style.family, style.size, style.weight, style.line_height, style.letter_spacing
        );
    }
    for layer in &doc.layers {
        let selector = format!("[data-layer=\"{}\"]", layer.name);
        if !layer.values.is_empty() {
            let _ = writeln!(out, "\n{selector} {{");
            for token in &layer.values {
                let _ = writeln!(out, "  --{}: {};", token.name, token.value);
            }
            out.push_str("}\n");
        }
        for style in &layer.styles {
            let _ = write!(
                out,
                "\n{selector} .{} {{\n  font-family: var(--font-{});\n  font-size: {};\n  font-weight: {};\n  line-height: {};\n  letter-spacing: {};\n}}\n",
                style.name, style.family, style.size, style.weight, style.line_height, style.letter_spacing
            );
        }
    }
    for level in &doc.glass_levels {
        let _ = write!(out, "\n.{} {{\n{}}}\n", glass_class(level), glass_rules(level, "  "));
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::emit::shared_themes;

    fn allied_document() -> Document {
        let resolver = crate::allied().unwrap();
        let base = Contexts::read(&resolver).unwrap();
        let shared: Vec<(String, Contexts)> =
            shared_themes(&resolver).unwrap().into_iter().map(|(names, c)| (names.name, c)).collect();
        document(&base, &shared).unwrap()
    }

    #[test]
    fn the_document_fits_the_list_format() {
        let doc = allied_document();
        assert!(doc.themes.len() <= MAX_THEMES);
        let names = doc
            .colours
            .iter()
            .chain(&doc.shadows)
            .map(|t| &t.name)
            .chain(doc.families.iter().flat_map(|f| f.tokens.iter().map(|t| &t.name)));
        let mut seen = std::collections::HashSet::new();
        for name in names {
            assert!(name.len() <= 64 && name.chars().all(|c| c.is_ascii_alphanumeric() || "_.-".contains(c)), "{name}");
            assert!(seen.insert(name.clone()), "{name} twice");
        }
        for token in doc.colours.iter().chain(&doc.shadows) {
            assert_eq!(token.values.len(), doc.themes.len(), "{}", token.name);
            assert!(token.values.iter().all(|v| !v.contains("var(") && !v.contains(" / ")), "{}", token.name);
        }
        for family in &doc.families {
            assert!(family.tokens.len() <= 60, "{}", family.key);
            assert!(family.tokens.iter().all(|t| t.value.len() <= 200 && !t.value.contains("var(")), "{}", family.key);
        }
    }

    #[test]
    fn alpha_colours_become_hex_with_alpha() {
        let c = Color { oklch: am_tokens::colour::Oklch::new(0.0, 0.0, 0.0), alpha: 0.5 };
        assert_eq!(colour_value(&c), "#00000080");
    }

    #[test]
    fn usage_falls_back_to_the_path() {
        let doc = allied_document();
        let ground = doc.colours.iter().find(|t| t.name == "am-color-surface-ground").unwrap();
        assert_eq!(ground.usage, "Surface: ground.");
        let padding = doc.families[0].tokens.iter().find(|t| t.name == "am-density-padding-x").unwrap();
        assert_eq!(padding.usage, "Density: padding x. Compact: 8px.");
    }

    #[test]
    fn font_faces_reach_both_files() {
        let mut doc = allied_document();
        doc.fonts = faces(
            r#"{"faces": [{"family": "Inter", "file": "inter-latin.woff2", "weight": "100 900", "style": "normal",
                "unicodeRange": "U+0000-00FF, U+0131"}, {"family": "Inter", "file": "all.woff2", "weight": "400",
                "style": "normal"}]}"#,
        )
        .unwrap();
        let json: Json = serde_json::from_str(&tokens_json(&doc, "0.0.0").unwrap()).unwrap();
        assert_eq!(json["type"]["fonts"][0]["unicodeRange"], "U+0000-00FF, U+0131");
        assert!(json["type"]["fonts"][1].get("unicodeRange").is_none());
        let css = tokens_css(&doc);
        assert!(css.contains(
            "src: url(\"fonts/inter-latin.woff2\") format(\"woff2\");\n  unicode-range: U+0000-00FF, U+0131;"
        ));
        assert!(faces(r#"{"faces": [{"family": "Inter"}]}"#).is_err());
    }
}
