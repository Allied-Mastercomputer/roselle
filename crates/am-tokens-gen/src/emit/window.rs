//! The `window` module of `am-tokens`: what a program that draws its own window needs, as plain numbers. Sizes and text
//! come from the layer of a workspace, colours and shadows from every theme.

use std::fmt::Write as _;

use super::rust::{doc, emit_fault, field, HEADER};
use super::Contexts;
use crate::{Color, Dimension, DimensionUnit, Error, Shadow, Token, TokenSet, Transition, Value};

/// The layer whose sizes and text styles a window starts from.
const LAYER: &str = "workspace";

/// The groups that become a struct of lengths or numbers with one constant: the group, the type, the constant.
const GROUPS: [(&str, &str, &str, &str); 5] = [
    ("radius", "Radius", "RADIUS", "How round corners are, by what they belong to."),
    ("border-width", "BorderWidth", "BORDER_WIDTH", "How thick lines are."),
    ("opacity", "Opacity", "OPACITY", "How much of a colour is left in a state, 0 to 1."),
    ("component", "Size", "SIZE", "The sizes of single components."),
    (
        "component",
        "Ratio",
        "RATIO",
        "The plain numbers of single components: shares, proportions and times in milliseconds.",
    ),
];

/// The module's file: `base` is the built-in theme, `themes` the shared ones by name.
pub fn module(base: &Contexts, themes: &[(String, Contexts)]) -> Result<String, Error> {
    let layer = base
        .layers
        .iter()
        .find(|(name, _)| name == LAYER)
        .map(|(_, set)| set)
        .ok_or_else(|| emit_fault(format!("the window tokens need the layer {LAYER}")))?;
    same_density(base, layer)?;
    let mut out =
        format!("{HEADER}\nuse crate::window::{{Rgba, Shadow, TextStyle, Transition, WindowLook, WindowTheme}};\nuse crate::Roles;\n");
    numbers_type(&mut out, "Density", "Heights, gaps and insets in logical pixels, at one density.", layer, "density");
    numbers_const(
        &mut out,
        ("COMFORTABLE", "Density", "Room for the hand and the eye; where an app starts."),
        layer,
        "density",
    )?;
    numbers_const(&mut out, ("COMPACT", "Density", "More on the screen at once."), &base.light_compact, "density")?;
    for (group, ty, name, about) in GROUPS {
        numbers_type(&mut out, ty, about, layer, group);
        numbers_const(&mut out, (name, ty, about), layer, group)?;
    }
    text_styles(&mut out, layer)?;
    motion(&mut out, layer);
    ink(&mut out, layer)?;
    elevation_type(&mut out, &base.light);
    let mut names = Vec::new();
    for (name, contexts) in std::iter::once(("neutral", base)).chain(themes.iter().map(|(n, c)| (n.as_str(), c))) {
        let constant = field(name).to_uppercase();
        let _ = writeln!(out, "\nstatic {constant}: WindowTheme = WindowTheme {{\n    name: {name:?},");
        for (ground, set) in [("dark", &contexts.dark), ("light", &contexts.light)] {
            let _ = writeln!(out, "    {ground}: WindowLook {{");
            look(&mut out, set);
            out.push_str("    },\n");
        }
        out.push_str("};\n");
        names.push(constant);
    }
    out.push_str("\n/// Every theme, the built-in one first.\npub static THEMES: &[&WindowTheme] = &[\n");
    for name in names {
        let _ = writeln!(out, "    &{name},");
    }
    out.push_str("];\n");
    Ok(out)
}

/// Compact is read without the layer, so a layer that changed a density would be half there; it is refused.
fn same_density(base: &Contexts, layer: &TokenSet) -> Result<(), Error> {
    for token in layer.under("density") {
        if base.light.get(&token.path).map(|t| &t.value) != Some(&token.value) {
            return Err(emit_fault(format!(
                "the layer {LAYER} changes {}, which compact would not follow",
                token.path
            )));
        }
    }
    Ok(())
}

/// Whether `token` belongs to the struct `ty`: lengths and plain numbers of one group go to two structs, so a library
/// can take the lengths in its own type.
fn held(token: &Token, ty: &str) -> bool {
    match ty {
        "Size" => matches!(token.value, Value::Dimension(_)),
        "Ratio" => matches!(token.value, Value::Number(_)),
        _ => true,
    }
}

/// The token's name after its group.
fn name(token: &Token) -> String {
    field(token.path.split_once('.').map_or(token.path.as_str(), |(_, rest)| rest))
}

/// A number as an `f32` literal.
fn float(n: f64) -> String {
    let n = (n * 10_000.0).round() / 10_000.0;
    if n.fract() == 0.0 {
        format!("{n:.1}")
    } else {
        format!("{n}")
    }
}

fn pixels(d: Dimension, path: &str) -> Result<f64, Error> {
    match d.unit {
        DimensionUnit::Px => Ok(d.value),
        DimensionUnit::Rem => Err(emit_fault(format!("{path} is in rem, which a window has not"))),
    }
}

fn plain(token: &Token) -> Result<String, Error> {
    match &token.value {
        Value::Dimension(d) => pixels(*d, &token.path).map(float),
        Value::Number(n) => Ok(float(*n)),
        _ => Err(emit_fault(format!("{} is a {}, which a struct of sizes does not hold", token.path, token.ty))),
    }
}

fn numbers_type(out: &mut String, ty: &str, about: &str, set: &TokenSet, group: &str) {
    let _ = writeln!(out, "\n/// {about}\n#[derive(Debug, Clone, Copy, PartialEq)]\npub struct {ty}<T = f32> {{");
    for token in set.under(group).filter(|t| held(t, ty)) {
        let _ = writeln!(out, "    /// {}\n    pub {}: T,", doc(token), name(token));
    }
    let _ = writeln!(
        out,
        "}}\n\nimpl<T: Copy> {ty}<T> {{\n    /// The same values in another type, such as a library's own length.\n    #[must_use]\n    pub fn map<U>(&self, f: impl Fn(T) -> U) -> {ty}<U> {{\n        {ty} {{"
    );
    for token in set.under(group).filter(|t| held(t, ty)) {
        let _ = writeln!(out, "            {0}: f(self.{0}),", name(token));
    }
    out.push_str("        }\n    }\n}\n");
}

fn numbers_const(
    out: &mut String,
    (constant, ty, about): (&str, &str, &str),
    set: &TokenSet,
    group: &str,
) -> Result<(), Error> {
    let _ = writeln!(out, "\n/// {about}\npub const {constant}: {ty} = {ty} {{");
    for token in set.under(group).filter(|t| held(t, ty)) {
        let _ = writeln!(out, "    {}: {},", name(token), plain(token)?);
    }
    out.push_str("};\n");
    Ok(())
}

fn text_styles(out: &mut String, set: &TokenSet) -> Result<(), Error> {
    let styles: Vec<_> = set
        .under("typography")
        .filter_map(|token| if let Value::Typography(style) = &token.value { Some((token, style)) } else { None })
        .collect();
    out.push_str("\n/// The text styles by role. They carry no colour: that is the theme's.\n#[derive(Debug, Clone, Copy, PartialEq)]\npub struct TextStyles {\n");
    for (token, _) in &styles {
        let _ = writeln!(out, "    /// {}\n    pub {}: TextStyle,", doc(token), name(token));
    }
    out.push_str("}\n\n/// The text styles of a window.\npub const TEXT_STYLES: TextStyles = TextStyles {\n");
    for (token, style) in styles {
        let size = pixels(style.font_size, &token.path)?;
        let families: Vec<String> = style.font_family.iter().map(|f| format!("{f:?}")).collect();
        let _ = writeln!(
            out,
            "    {}: TextStyle {{ families: &[{}], size: {}, weight: {}, line_height: {}, letter_spacing: {} }},",
            name(token),
            families.join(", "),
            float(size),
            style.font_weight,
            float(size * style.line_height),
            float(pixels(style.letter_spacing, &token.path)?)
        );
    }
    out.push_str("};\n");
    Ok(())
}

fn motion(out: &mut String, set: &TokenSet) {
    let moves: Vec<_> = set
        .under("motion")
        .filter_map(|token| if let Value::Transition(t) = &token.value { Some((token, t)) } else { None })
        .collect();
    out.push_str(
        "\n/// How things move, by what moves.\n#[derive(Debug, Clone, Copy, PartialEq)]\npub struct Motion {\n",
    );
    for (token, _) in &moves {
        let _ = writeln!(out, "    /// {}\n    pub {}: Transition,", doc(token), name(token));
    }
    out.push_str("}\n\n/// The motion of a window.\npub const MOTION: Motion = Motion {\n");
    for (token, Transition { duration, delay, timing }) in moves {
        let curve: Vec<String> = timing.iter().map(|n| float(*n)).collect();
        let _ = writeln!(
            out,
            "    {}: Transition {{ duration_ms: {:.0}, delay_ms: {:.0}, curve: [{}] }},",
            name(token),
            duration.ms,
            delay.ms,
            curve.join(", ")
        );
    }
    out.push_str("};\n");
}

/// What is drawn into a picture: colours, shares, lengths, a time and a shadow in one struct, and the pens in their order.
fn ink(out: &mut String, set: &TokenSet) -> Result<(), Error> {
    let (mut fields, mut values, mut pens) = (String::new(), String::new(), Vec::new());
    for token in set.under("ink") {
        let (ty, value) = match &token.value {
            Value::Color(c) => ("Rgba", rgba(c)),
            Value::Duration(d) => ("f32", float(d.ms)),
            Value::Shadow(layers) => ("&'static [Shadow]", shadow(layers)),
            _ => ("f32", plain(token)?),
        };
        if let Some(pen) = token.path.strip_prefix("ink.pen.") {
            pens.push(format!("({pen:?}, {value})"));
        }
        let _ = writeln!(fields, "    /// {}\n    pub {}: {ty},", doc(token), name(token));
        let _ = writeln!(values, "    {}: {value},", name(token));
    }
    let about = "What is drawn into a picture or a video: the same in every theme, since it is seen without the app.";
    let _ = write!(
        out,
        "\n/// {about}\n#[derive(Debug, Clone, Copy, PartialEq)]\npub struct Ink {{\n{fields}}}\n\n/// {about}\npub const INK: Ink = Ink {{\n{values}}};\n"
    );
    let _ = writeln!(
        out,
        "\n/// The colours of a pen in the order they are offered, each with its name.\npub const PENS: [(&str, Rgba); {}] = [{}];",
        pens.len(),
        pens.join(", ")
    );
    Ok(())
}

fn shadows_of(set: &TokenSet) -> impl Iterator<Item = (&Token, &Vec<Shadow>)> {
    set.under("elevation").filter_map(|token| {
        if let Value::Shadow(layers) = &token.value {
            Some((token, layers))
        } else {
            None
        }
    })
}

fn elevation_type(out: &mut String, set: &TokenSet) {
    out.push_str("\n/// The shadows by what they lift, each a list of layers with the topmost first.\n#[derive(Debug, Clone, Copy, PartialEq)]\npub struct Elevation {\n");
    for (token, _) in shadows_of(set) {
        let _ = writeln!(out, "    /// {}\n    pub {}: &'static [Shadow],", doc(token), name(token));
    }
    out.push_str("}\n");
}

/// A colour as `Rgba::hex(0xRRGGBBAA)`.
fn rgba(c: &Color) -> String {
    let (r, g, b) = c.oklch.to_srgb().to_u8();
    #[allow(clippy::cast_possible_truncation, clippy::cast_sign_loss, reason = "clamped to 0–255 and rounded")]
    let alpha = (c.alpha.clamp(0.0, 1.0) * 255.0).round() as u8;
    format!("Rgba::hex(0x{r:02X}{g:02X}_{b:02X}{alpha:02X})")
}

/// The layers of a shadow as a slice.
fn shadow(layers: &[Shadow]) -> String {
    let layers: Vec<String> = layers
        .iter()
        .map(|s| {
            format!(
                "Shadow {{ x: {}, y: {}, blur: {}, spread: {}, color: {} }}",
                float(s.offset_x.value),
                float(s.offset_y.value),
                float(s.blur.value),
                float(s.spread.value),
                rgba(&s.color)
            )
        })
        .collect();
    format!("&[{}]", layers.join(", "))
}

fn look(out: &mut String, set: &TokenSet) {
    out.push_str("        colors: Roles {\n");
    for token in set.under("color") {
        if let Value::Color(c) = &token.value {
            let _ = writeln!(out, "            {}: {},", name(token), rgba(c));
        }
    }
    out.push_str("        },\n        elevation: Elevation {\n");
    for (token, layers) in shadows_of(set) {
        let _ = writeln!(out, "            {}: {},", name(token), shadow(layers));
    }
    out.push_str("        },\n");
}
