//! Themes written as a palette or as seed colours, expanded into the token files of a theme.
//!
//! A palette names the 19 colour slots of a theme (`bg0 … purple`) for each ground; a seed names four colours per
//! ground (`ground`, `accent`, `warm`, `cool`) and the slots are derived from them in OKLCH. Either way the slots
//! become the 105 colour roles through the role table (`tokens/roles.json`), and every foreground that misses a
//! contrast pair the base set declares moves along lightness to the nearest step that passes. The result is the
//! light and dark token document pair a theme is made of, so the resolver, the checks and the emitters see no
//! difference. A palette or seed may pin single slots (`slots`) or single roles (`roles`) per ground.

use std::collections::HashMap;

use serde_json::{Map, Number, Value as Json};

use crate::emit::rust::PALETTE_ROLES;
use crate::Error;

/// The role table: each colour role of the base set and the expression that gives it its colour.
const ROLES: &str = include_str!("../tokens/roles.json");

/// The slots of a theme, in the order the token files list them.
const SLOTS: [&str; 19] = [
    "bg0", "bg1", "bgo", "bgs", "bg2", "bg3", "fg1", "fg2", "fg3", "line1", "line2", "accent", "red", "orange",
    "yellow", "green", "cyan", "blue", "purple",
];

/// The margin a fitted pair keeps above its minimum ratio.
const MARGIN: f64 = 0.05;

/// The roles fitted last: they sit on colours that other roles fit first.
const LAST: [&str; 2] = ["text.on-accent", "text.inverse"];

/// A colour as sRGB bytes.
type Colour = [u8; 3];

/// A failure inside the expansion, before it is given the file it came from.
type Fail = String;

// ---- colour maths: sRGB, OKLab, WCAG contrast -----------------------------------------------------------------

fn parse_hex(text: &str) -> Option<Colour> {
    let digits = text.strip_prefix('#')?;
    if digits.len() != 6 {
        return None;
    }
    let part = |at: usize| u8::from_str_radix(digits.get(at..at + 2)?, 16).ok();
    Some([part(0)?, part(2)?, part(4)?])
}

fn hex(colour: Colour) -> String {
    format!("#{:02x}{:02x}{:02x}", colour[0], colour[1], colour[2])
}

fn byte(channel: f64) -> u8 {
    #[allow(clippy::cast_possible_truncation, clippy::cast_sign_loss, reason = "clamped to 0..=255 first")]
    let byte = channel.clamp(0.0, 255.0).round() as u8;
    byte
}

fn linear(channel: u8) -> f64 {
    let c = f64::from(channel) / 255.0;
    if c <= 0.04045 {
        c / 12.92
    } else {
        ((c + 0.055) / 1.055).powf(2.4)
    }
}

fn gamma(c: f64) -> f64 {
    255.0 * if c <= 0.003_130_8 { 12.92 * c } else { 1.055 * c.powf(1.0 / 2.4) - 0.055 }
}

fn to_oklab(colour: Colour) -> [f64; 3] {
    let [red, green, blue] = colour.map(linear);
    let long = (0.412_221_470_8 * red + 0.536_332_536_3 * green + 0.051_445_992_9 * blue).cbrt();
    let medium = (0.211_903_498_2 * red + 0.680_699_545_1 * green + 0.107_396_956_6 * blue).cbrt();
    let short = (0.088_302_461_9 * red + 0.281_718_837_6 * green + 0.629_978_700_5 * blue).cbrt();
    [
        0.210_454_255_3 * long + 0.793_617_785 * medium - 0.004_072_046_8 * short,
        1.977_998_495_1 * long - 2.428_592_205 * medium + 0.450_593_709_9 * short,
        0.025_904_037_1 * long + 0.782_771_766_2 * medium - 0.808_675_766 * short,
    ]
}

fn from_oklab([light, green_red, blue_yellow]: [f64; 3]) -> Colour {
    let long = (light + 0.396_337_777_4 * green_red + 0.215_803_757_3 * blue_yellow).powi(3);
    let medium = (light - 0.105_561_345_8 * green_red - 0.063_854_172_8 * blue_yellow).powi(3);
    let short = (light - 0.089_484_177_5 * green_red - 1.291_485_548 * blue_yellow).powi(3);
    [
        byte(gamma(4.076_741_662_1 * long - 3.307_711_591_3 * medium + 0.230_969_929_2 * short)),
        byte(gamma(-1.268_438_004_6 * long + 2.609_757_401_1 * medium - 0.341_319_396_5 * short)),
        byte(gamma(-0.004_196_086_3 * long - 0.703_418_614_7 * medium + 1.707_614_701 * short)),
    ]
}

fn mix(from: Colour, to: Colour, amount: f64) -> Colour {
    let (start, end) = (to_oklab(from), to_oklab(to));
    from_oklab([0, 1, 2].map(|i| start[i] + (end[i] - start[i]) * amount))
}

fn with_lightness(colour: Colour, lightness: f64) -> Colour {
    let [_, green_red, blue_yellow] = to_oklab(colour);
    from_oklab([lightness, green_red, blue_yellow])
}

fn luminance(colour: Colour) -> f64 {
    let [r, g, b] = colour.map(linear);
    0.2126 * r + 0.7152 * g + 0.0722 * b
}

fn contrast(a: Colour, b: Colour) -> f64 {
    let (x, y) = (luminance(a), luminance(b));
    (x.max(y) + 0.05) / (x.min(y) + 0.05)
}

/// Lightness, chroma and hue (degrees) of a colour.
fn lch(colour: Colour) -> [f64; 3] {
    let [l, a, b] = to_oklab(colour);
    [l, a.hypot(b), b.atan2(a).to_degrees()]
}

fn from_lch(l: f64, c: f64, h: f64) -> Colour {
    let radians = h.to_radians();
    from_oklab([l, c * radians.cos(), c * radians.sin()])
}

/// The xterm-256 index of the colour nearest to `colour` in the colour cube and the grey ramp.
fn xterm256(colour: Colour) -> u8 {
    const CUBE: [i32; 6] = [0, 95, 135, 175, 215, 255];
    let target = colour.map(i32::from);
    let mut best = (i32::MAX, 16_u8);
    for index in 16_u8..=255 {
        let rgb = if index < 232 {
            let at = usize::from(index - 16);
            [CUBE[at / 36], CUBE[(at / 6) % 6], CUBE[at % 6]]
        } else {
            [8 + i32::from(index - 232) * 10; 3]
        };
        let distance: i32 = (0..3).map(|k| (rgb[k] - target[k]).pow(2)).sum();
        if distance < best.0 {
            best = (distance, index);
        }
    }
    best.1
}

// ---- expressions: a slot, a hex, mix(a,b,t), lighten(a,t), alpha(a,t) -------------------------------------------

/// What an expression gives: a colour, the slot it is (when it is one) and an alpha (when it has one).
#[derive(Clone, Debug)]
struct Val {
    colour: Colour,
    alpha: Option<f64>,
    slot: Option<String>,
}

impl Val {
    fn plain(colour: Colour) -> Val {
        Val { colour, alpha: None, slot: None }
    }
}

fn split_args(text: &str) -> Vec<&str> {
    let (mut out, mut depth, mut from) = (Vec::new(), 0_i32, 0);
    for (at, c) in text.char_indices() {
        match c {
            '(' => depth += 1,
            ')' => depth -= 1,
            ',' if depth == 0 => {
                out.push(text[from..at].trim());
                from = at + 1;
            }
            _ => {}
        }
    }
    out.push(text[from..].trim());
    out
}

fn number(text: &str) -> Result<f64, Fail> {
    text.parse().map_err(|_| format!("{text} is not a number"))
}

fn evaluate(text: &str, slots: &HashMap<String, Colour>) -> Result<Val, Fail> {
    if let Some((name, rest)) = text.split_once('(') {
        let inner = rest.strip_suffix(')').ok_or_else(|| format!("{text}: a call needs its closing bracket"))?;
        let args = split_args(inner);
        let arg = |i: usize| -> Result<&str, Fail> {
            args.get(i).copied().ok_or_else(|| format!("{text}: too few arguments"))
        };
        let colour = |i: usize| -> Result<Colour, Fail> { Ok(evaluate(arg(i)?, slots)?.colour) };
        return match name {
            "mix" => Ok(Val::plain(mix(colour(0)?, colour(1)?, number(arg(2)?)?))),
            "lighten" => {
                let (ground, text_colour) = (slots.get("bg0"), slots.get("fg1"));
                let (Some(&ground), Some(&text_colour)) = (ground, text_colour) else {
                    return Err(format!("{text}: lighten needs the bg0 and fg1 slots"));
                };
                let light = if luminance(ground) > luminance(text_colour) { ground } else { text_colour };
                Ok(Val::plain(mix(colour(0)?, light, number(arg(1)?)?)))
            }
            "alpha" => Ok(Val { colour: colour(0)?, alpha: Some(number(arg(1)?)?), slot: None }),
            _ => Err(format!("unknown function {name}")),
        };
    }
    if text.starts_with('#') {
        return parse_hex(&text.to_lowercase())
            .map(Val::plain)
            .ok_or_else(|| format!("{text} is not a #rrggbb colour"));
    }
    slots
        .get(text)
        .map(|&colour| Val { colour, alpha: None, slot: Some(text.to_owned()) })
        .ok_or_else(|| format!("unknown slot {text}"))
}

/// The slots a specification names, in the order they resolve: a slot that needs a later one resolves in a later pass.
fn resolve_slots(spec: &[(String, String)]) -> Result<Vec<(String, Colour)>, Fail> {
    let mut pending: Vec<&(String, String)> = spec.iter().collect();
    let mut done: Vec<(String, Colour)> = Vec::new();
    let mut known: HashMap<String, Colour> = HashMap::new();
    for _ in 0..10 {
        if pending.is_empty() {
            break;
        }
        let mut waiting = Vec::new();
        for entry in pending {
            match evaluate(&entry.1, &known) {
                Ok(value) => {
                    known.insert(entry.0.clone(), value.colour);
                    done.push((entry.0.clone(), value.colour));
                }
                Err(_) => waiting.push(entry),
            }
        }
        pending = waiting;
    }
    if let Some((name, text)) = pending.first() {
        return Err(format!("slot {name}: {text} does not resolve"));
    }
    Ok(done)
}

// ---- the contrast pairs of the base set -------------------------------------------------------------------------

/// The pairs a role declares: the role it sits on and the least ratio.
type Pairs = Vec<(String, Vec<(String, f64)>)>;

fn minimum(level: &str) -> Result<f64, Fail> {
    match level {
        "body" => Ok(4.5),
        "large" | "ui" => Ok(3.0),
        other => Err(format!("contrast level {other} is none of body, large, ui")),
    }
}

fn collect_pairs(node: &Json, path: &str, out: &mut Pairs) -> Result<(), Fail> {
    let Some(object) = node.as_object() else { return Ok(()) };
    if object.contains_key("$value") {
        let declared = node.pointer("/$extensions/allied/contrast").and_then(Json::as_array);
        if let Some(list) = declared {
            let mut pairs = Vec::new();
            for pair in list {
                let on = pair
                    .get("on")
                    .and_then(Json::as_str)
                    .ok_or_else(|| format!("{path}: a contrast pair has no `on`"))?;
                let level = pair.get("level").and_then(Json::as_str).unwrap_or_default();
                pairs.push((on.strip_prefix("color.").unwrap_or(on).to_owned(), minimum(level)?));
            }
            out.push((path.to_owned(), pairs));
        }
        return Ok(());
    }
    for (key, child) in object.iter().filter(|(key, _)| !key.starts_with('$')) {
        let at = if path.is_empty() { key.clone() } else { format!("{path}.{key}") };
        collect_pairs(child, &at, out)?;
    }
    Ok(())
}

/// The role table in file order: a role and its expression for each ground.
fn role_table() -> Result<Vec<(String, [String; 2])>, Fail> {
    let table: Json = serde_json::from_str(ROLES).map_err(|e| format!("tokens/roles.json: {e}"))?;
    let object = table.as_object().ok_or("tokens/roles.json is not an object")?;
    object
        .iter()
        .map(|(role, expression)| {
            let pick = |ground: &str| match expression {
                Json::String(text) => Ok(text.clone()),
                other => other
                    .get(ground)
                    .and_then(Json::as_str)
                    .map(str::to_owned)
                    .ok_or_else(|| format!("role {role}: no {ground} expression")),
            };
            Ok((role.clone(), [pick("light")?, pick("dark")?]))
        })
        .collect()
}

// ---- one ground of one theme ------------------------------------------------------------------------------------

struct Fitted {
    slots: Vec<(String, Colour)>,
    values: Vec<(String, Val)>,
    notes: Vec<String>,
}

/// The smallest lightness step from `start`, up or down, whose colour `passes`.
fn nearest_lightness(start: Colour, passes: impl Fn(Colour) -> bool) -> Option<(Colour, f64)> {
    let from = to_oklab(start)[0];
    for step in 1..=200 {
        for sign in [1.0, -1.0] {
            let l = from + sign * f64::from(step) * 0.005;
            if !(0.0..=1.0).contains(&l) {
                continue;
            }
            let colour = with_lightness(start, l);
            if passes(colour) {
                return Some((colour, l));
            }
        }
    }
    None
}

fn note(role: &str, from: &Val, was: f64, now: f64) -> String {
    format!("{role} {} lightness {was:.3} to {now:.3}", from.slot.as_deref().unwrap_or("computed"))
}

/// The roles of one ground, fitted to the declared pairs.
fn fit(spec: &[(String, String)], roles: &[(String, String)], pairs: &Pairs, ground: &str) -> Result<Fitted, Fail> {
    let slots = resolve_slots(spec)?;
    let known: HashMap<String, Colour> = slots.iter().cloned().collect();
    let mut values: Vec<(String, Val)> = Vec::new();
    for (role, expression) in roles {
        values.push((role.clone(), evaluate(expression, &known).map_err(|e| format!("role {role}: {e}"))?));
    }
    let index: HashMap<String, usize> = values.iter().enumerate().map(|(i, (role, _))| (role.clone(), i)).collect();
    let on =
        |name: &str| index.get(name).copied().ok_or_else(|| format!("a contrast pair names {name}, which is no role"));
    for (role, list) in pairs {
        on(role)?;
        list.iter().try_for_each(|(name, _)| on(name).map(|_| ()))?;
    }
    let declared: HashMap<&str, &Vec<(String, f64)>> = pairs.iter().map(|(role, list)| (role.as_str(), list)).collect();
    let mut ordered: Vec<&(String, Vec<(String, f64)>)> = pairs.iter().collect();
    ordered.sort_by_key(|(role, _)| LAST.contains(&role.as_str()));
    let mut notes: Vec<String> = Vec::new();
    for _ in 0..3 {
        for (role, list) in &ordered {
            let at = on(role)?;
            let own = values[at].1.clone();
            let passes = |colour: Colour, values: &[(String, Val)]| {
                list.iter().all(|(sits_on, least)| {
                    contrast(colour, values[index[sits_on.as_str()]].1.colour) >= least + MARGIN
                })
            };
            if passes(own.colour, &values) {
                continue;
            }
            if let Some((colour, l)) = nearest_lightness(own.colour, |c| passes(c, &values)) {
                notes.push(note(role, &own, to_oklab(own.colour)[0], l));
                values[at].1 = Val::plain(colour);
                continue;
            }
            // no lightness of its own passes (text on an accent): move the colours it sits on instead
            for (sits_on, least) in list.iter().filter(|(name, _)| {
                !["surface.", "diff.", "markdown.", "harness.", "agent."].iter().any(|p| name.starts_with(p))
            }) {
                let target_at = on(sits_on)?;
                let target = values[target_at].1.clone();
                let others = declared.get(sits_on.as_str()).map_or(&[][..], |list| list.as_slice());
                let target_ok = |colour: Colour, values: &[(String, Val)]| {
                    contrast(colour, own.colour) >= least + MARGIN
                        && others.iter().all(|(name, floor)| {
                            contrast(colour, values[index[name.as_str()]].1.colour) >= floor + MARGIN
                        })
                };
                let (colour, l) = nearest_lightness(target.colour, |c| target_ok(c, &values)).ok_or_else(|| {
                    format!(
                        "{ground} {role}: nothing passes against {sits_on} (own {}, target {})",
                        hex(own.colour),
                        hex(target.colour)
                    )
                })?;
                notes.push(note(sits_on, &target, to_oklab(target.colour)[0], l));
                values[target_at].1 = Val::plain(colour);
            }
        }
    }
    let mut unique: Vec<String> = Vec::new();
    for entry in notes {
        if !unique.contains(&entry) {
            unique.push(entry);
        }
    }
    Ok(Fitted { slots, values, notes: unique })
}

// ---- the token documents ----------------------------------------------------------------------------------------

fn whole_or_fraction(x: f64) -> Json {
    if x.fract() == 0.0 {
        #[allow(clippy::cast_possible_truncation, reason = "a whole number of small size")]
        let whole = x as i64;
        return Json::Number(Number::from(whole));
    }
    Number::from_f64(x).map_or(Json::Null, Json::Number)
}

fn colour_value(colour: Colour, alpha: Option<f64>) -> Json {
    let mut object = Map::new();
    object.insert("colorSpace".into(), "srgb".into());
    let components = colour
        .iter()
        .map(|&c| whole_or_fraction(format!("{:.6}", f64::from(c) / 255.0).parse().unwrap_or(0.0)))
        .collect();
    object.insert("components".into(), Json::Array(components));
    if let Some(alpha) = alpha {
        object.insert("alpha".into(), whole_or_fraction(alpha));
    }
    Json::Object(object)
}

/// A theme's name and the words of its description: what it is and where its colours come from.
struct Meta<'a> {
    name: &'a str,
    lead: &'a str,
    tail: &'a str,
}

fn document(meta: &Meta<'_>, fitted: &Fitted, ground: &str) -> Json {
    let moved = if fitted.notes.is_empty() { "none".to_owned() } else { fitted.notes.join("; ") };
    let mut group = Map::new();
    group.insert("$type".into(), "color".into());
    group.insert(
        "$description".into(),
        format!("{} ({ground}). {} Roles the declared contrast pairs moved: {moved}.", meta.lead, meta.tail).into(),
    );
    for (slot, colour) in &fitted.slots {
        let mut token = Map::new();
        token.insert("$value".into(), colour_value(*colour, None));
        group.insert(slot.clone(), Json::Object(token));
    }
    let terminal: Vec<&str> = PALETTE_ROLES.iter().filter_map(|(_, path)| path.strip_prefix("color.")).collect();
    let mut semantic = Map::new();
    semantic.insert("$type".into(), "color".into());
    for (role, value) in &fitted.values {
        let mut token = Map::new();
        let slotted = value.slot.as_ref().filter(|_| !fitted.notes.iter().any(|n| n.starts_with(&format!("{role} "))));
        let content = match (value.alpha, slotted) {
            (Some(alpha), _) => colour_value(value.colour, Some(alpha)),
            (None, Some(slot)) => Json::String(format!("{{primitive.color.{}.{slot}}}", meta.name)),
            (None, None) => colour_value(value.colour, None),
        };
        token.insert("$value".into(), content);
        if terminal.contains(&role.as_str()) {
            let mut term = Map::new();
            term.insert("256".into(), Json::Number(Number::from(xterm256(value.colour))));
            term.insert("true".into(), hex(value.colour).to_uppercase().into());
            let mut allied = Map::new();
            allied.insert("term".into(), Json::Object(term));
            let mut extensions = Map::new();
            extensions.insert("allied".into(), Json::Object(allied));
            token.insert("$extensions".into(), Json::Object(extensions));
        }
        let mut at = &mut semantic;
        let parts: Vec<&str> = role.split('.').collect();
        for part in &parts[..parts.len() - 1] {
            let next = at.entry((*part).to_owned()).or_insert_with(|| Json::Object(Map::new()));
            let Json::Object(inner) = next else { return Json::Null };
            at = inner;
        }
        at.insert(parts[parts.len() - 1].to_owned(), Json::Object(token));
    }
    let mut primitive = Map::new();
    let mut colours = Map::new();
    colours.insert(meta.name.to_owned(), Json::Object(group));
    primitive.insert("color".into(), Json::Object(colours));
    let mut root = Map::new();
    root.insert("primitive".into(), Json::Object(primitive));
    root.insert("color".into(), Json::Object(semantic));
    Json::Object(root)
}

// ---- reading palettes and seeds -------------------------------------------------------------------------------

fn text_of<'a>(object: &'a Json, key: &str, file: &str) -> Result<&'a str, Error> {
    object.get(key).and_then(Json::as_str).ok_or_else(|| fault(file, format!("`{key}` is missing")))
}

fn fault(file: &str, what: impl std::fmt::Display) -> Error {
    Error::Resolver { what: format!("{file}: {what}") }
}

/// The entries of an optional `{ "light": {…}, "dark": {…} }` group of `object` for one ground.
fn pins(object: &Json, group: &str, ground: &str, file: &str) -> Result<Vec<(String, String)>, Error> {
    let Some(entries) = object.get(group).and_then(|g| g.get(ground)) else { return Ok(Vec::new()) };
    let entries = entries.as_object().ok_or_else(|| fault(file, format!("`{group}.{ground}` is not an object")))?;
    entries
        .iter()
        .map(|(key, value)| {
            let text = value.as_str().ok_or_else(|| fault(file, format!("`{group}.{ground}.{key}` is not text")))?;
            Ok((key.clone(), text.to_owned()))
        })
        .collect()
}

/// `spec` with each pinned entry replacing the one of its name (or added when it has none).
fn pinned(mut spec: Vec<(String, String)>, pins: Vec<(String, String)>) -> Vec<(String, String)> {
    for (key, text) in pins {
        match spec.iter_mut().find(|(name, _)| *name == key) {
            Some(entry) => entry.1 = text,
            None => spec.push((key, text)),
        }
    }
    spec
}

fn base_pairs(base: &Json, file: &str) -> Result<Pairs, Error> {
    let mut pairs = Pairs::new();
    collect_pairs(base.get("color").unwrap_or(&Json::Null), "", &mut pairs).map_err(|e| fault(file, e))?;
    Ok(pairs)
}

/// Both grounds of a theme: its slots and the roles' expressions per ground, expanded to the light and dark documents.
fn expand(
    file: &str,
    meta: &Meta<'_>,
    slots: &[Vec<(String, String)>; 2],
    role_pins: &[Vec<(String, String)>; 2],
    base: &Json,
) -> Result<(Json, Json), Error> {
    let pairs = base_pairs(base, file)?;
    let table = role_table().map_err(|e| fault(file, e))?;
    let mut documents = Vec::new();
    for (at, ground) in ["light", "dark"].into_iter().enumerate() {
        let roles = pinned(
            table.iter().map(|(role, expressions)| (role.clone(), expressions[at].clone())).collect(),
            role_pins[at].clone(),
        );
        let fitted = fit(&slots[at], &roles, &pairs, ground).map_err(|e| fault(file, format!("{ground}: {e}")))?;
        documents.push(document(meta, &fitted, ground));
    }
    let dark = documents.pop().unwrap_or(Json::Null);
    let light = documents.pop().unwrap_or(Json::Null);
    Ok((light, dark))
}

/// The light and dark documents of a theme given as a palette: `name`, `title`, `variants`, `notice` and the full
/// `light` and `dark` slot lists. `file` names the palette in errors.
pub fn palette_theme(file: &str, palette: &Json, base: &Json) -> Result<(String, Json, Json), Error> {
    let name = text_of(palette, "name", file)?;
    let lead = format!("{} {}", text_of(palette, "title", file)?, text_of(palette, "variants", file)?);
    let tail = format!("Colours as published by {}; see THIRD-PARTY.md.", text_of(palette, "notice", file)?);
    let mut slots = [Vec::new(), Vec::new()];
    for (at, ground) in ["light", "dark"].into_iter().enumerate() {
        let listed = palette
            .get(ground)
            .and_then(Json::as_object)
            .ok_or_else(|| fault(file, format!("`{ground}` is missing")))?;
        for (slot, expression) in listed {
            let text = expression.as_str().ok_or_else(|| fault(file, format!("`{ground}.{slot}` is not text")))?;
            slots[at].push((slot.clone(), text.to_owned()));
        }
    }
    let role_pins = [pins(palette, "roles", "light", file)?, pins(palette, "roles", "dark", file)?];
    let (light, dark) = expand(file, &Meta { name, lead: &lead, tail: &tail }, &slots, &role_pins, base)?;
    Ok((name.to_owned(), light, dark))
}

/// The slots a ground's seed colours give.
fn seed_slots(seed: &Json, ground: &str, file: &str) -> Result<Vec<(String, String)>, Error> {
    let group = seed.get(ground).ok_or_else(|| fault(file, format!("`{ground}` is missing")))?;
    let colour = |key: &str| -> Result<Colour, Error> {
        let text =
            group.get(key).and_then(Json::as_str).ok_or_else(|| fault(file, format!("`{ground}.{key}` is missing")))?;
        parse_hex(&text.to_lowercase())
            .ok_or_else(|| fault(file, format!("`{ground}.{key}`: {text} is not a #rrggbb colour")))
    };
    let (base, accent, warm, cool) = (colour("ground")?, colour("accent")?, colour("warm")?, colour("cool")?);
    let dark = ground == "dark";
    let [lg, cg, hg] = lch(base);
    let tint = cg.min(0.03);
    let surface = |shift: f64| hex(from_lch((lg + shift).clamp(0.0, 1.0), tint, hg));
    let (raised, overlay, sunken, selected, active) = if dark {
        (surface(0.03), surface(0.03), surface(-0.04), surface(0.06), surface(0.10))
    } else {
        (surface(-0.02), hex(base), surface(-0.04), surface(-0.06), surface(-0.09))
    };
    let text = |l: f64| hex(from_lch(l, tint.min(0.02), hg));
    let [la, ca, _] = lch(accent);
    let (hue_l, hue_c) =
        if dark { (la.clamp(0.62, 0.80), ca.clamp(0.10, 0.18)) } else { (la.clamp(0.42, 0.58), ca.clamp(0.10, 0.18)) };
    let pull = |anchor: f64, toward: f64| anchor + ((toward - anchor + 540.0).rem_euclid(360.0) - 180.0) * 0.25;
    let (warm_hue, cool_hue) = (lch(warm)[2], lch(cool)[2]);
    let hue = |anchor: f64, toward: f64| hex(from_lch(hue_l, hue_c, pull(anchor, toward)));
    let table: [(&str, String); 19] = [
        ("bg0", hex(base)),
        ("bg1", raised),
        ("bgo", overlay),
        ("bgs", sunken),
        ("bg2", selected),
        ("bg3", active),
        ("fg1", text(if dark { 0.92 } else { 0.25 })),
        ("fg2", text(if dark { 0.72 } else { 0.45 })),
        ("fg3", "mix(fg2,bg0,0.35)".to_owned()),
        ("line1", "mix(bg0,bg3,0.7)".to_owned()),
        ("line2", "bg3".to_owned()),
        ("accent", hex(accent)),
        ("red", hue(27.0, warm_hue)),
        ("orange", hue(55.0, warm_hue)),
        ("yellow", hue(95.0, warm_hue)),
        ("green", hue(145.0, cool_hue)),
        ("cyan", hue(200.0, cool_hue)),
        ("blue", hue(255.0, cool_hue)),
        ("purple", hue(305.0, cool_hue)),
    ];
    debug_assert!(table.iter().map(|(slot, _)| *slot).eq(SLOTS));
    Ok(pinned(
        table.into_iter().map(|(slot, text)| (slot.to_owned(), text)).collect(),
        pins(seed, "slots", ground, file)?,
    ))
}

/// The light and dark documents of a theme given as seed colours (`ground`, `accent`, `warm`, `cool` for each ground,
/// optional `slots` and `roles` pins, `title`). `name` is the theme's name, `file` names the seed in errors.
pub fn seed_theme(name: &str, file: &str, seed: &Json, base: &Json) -> Result<(Json, Json), Error> {
    let lead = text_of(seed, "title", file)?;
    let slots = [seed_slots(seed, "light", file)?, seed_slots(seed, "dark", file)?];
    let role_pins = [pins(seed, "roles", "light", file)?, pins(seed, "roles", "dark", file)?];
    expand(file, &Meta { name, lead, tail: "Derived from seed colours." }, &slots, &role_pins, base)
}

/// The text of a theme's token file: two-space indented JSON and a final newline.
#[must_use]
pub fn render(document: &Json) -> String {
    let mut text = serde_json::to_string_pretty(document).unwrap_or_default();
    text.push('\n');
    text
}
