//! The Dart side of what a theme sets for single components: `look.g.dart` with one class per component, every value of which
//! may be absent, and the constants of an app's theme.

use std::fmt::Write as _;

use super::dart::{colour, doc, ident, length, shadows, text_style, transition, HEADER};
use super::look::{components, part, set_by};
use super::web::number;
use super::Contexts;
use crate::{Error, Token, TokenSet, Type, Value};

/// The Dart type of a look and how two of it blend.
fn kind(token: &Token) -> Result<(&'static str, &'static str), Error> {
    match token.ty {
        Type::Dimension | Type::Number => Ok(("double", "lerpDouble")),
        Type::Color => Ok(("Color", "Color.lerp")),
        Type::Typography => Ok(("TextStyle", "TextStyle.lerp")),
        Type::Shadow => Ok(("List<BoxShadow>", "BoxShadow.lerpList")),
        Type::Transition => Ok(("AlliedTransition", "swapTransition")),
        _ => Err(Error::Emit { what: format!("{} is a {}, which no look holds", token.path, token.ty) }),
    }
}

fn class_name(component: &str) -> String {
    format!("Allied{}Look", capital(component))
}

/// A token path as the start of a Dart type's name.
fn capital(path: &str) -> String {
    let name = ident(path);
    let mut letters = name.chars();
    let first = letters.next().map(|c| c.to_ascii_uppercase()).into_iter();
    first.chain(letters).collect()
}

/// The group in which an app's theme holds the values of the app's own parts.
const APP: &str = "app";

/// What the theme `name` sets for the app's own parts, as a class of constants (`app.row.gap` gives `rowGap`); empty
/// where it sets none. A constant has one value, so one that differs on dark is refused.
pub(super) fn parts(name: &str, theme: &Contexts, phone: &TokenSet) -> Result<String, Error> {
    let mut fields = String::new();
    for token in theme.light.under(APP) {
        if theme.dark.get(&token.path).map(|t| &t.value) != Some(&token.value) {
            return Err(Error::Emit { what: format!("{} differs on dark, and Dart keeps it fixed", token.path) });
        }
        let (ty, _) = kind(token)?;
        let field = ident(token.path.split_once('.').map_or("", |(_, rest)| rest));
        fields.push('\n');
        doc(&mut fields, token);
        let _ = writeln!(fields, "  static const {ty} {field} = {};", value(token, phone)?);
    }
    Ok(if fields.is_empty() {
        fields
    } else {
        format!(
            "\n/// What the theme `{name}` sets for the parts that are the app's own.\nabstract final class {}Parts {{{fields}}}\n",
            capital(name)
        )
    })
}

/// One class of values that may be absent: its fields with their types, docs and the function that blends each.
struct Field {
    name: String,
    ty: String,
    blend: String,
    doc: String,
    /// The value without one; none leaves the field null.
    fallback: Option<String>,
}

fn class(out: &mut String, name: &str, about: &str, fields: &[Field]) {
    let _ = write!(out, "\n/// {about}\n@immutable\nclass {name} with Diagnosticable {{\n  /// The values that are given.\n  const {name}({{\n");
    for f in fields {
        let fallback = f.fallback.as_ref().map_or_else(String::new, |v| format!(" = {v}"));
        let _ = writeln!(out, "    this.{}{fallback},", f.name);
    }
    out.push_str("  });\n\n");
    for f in fields {
        let absent = if f.fallback.is_some() { "" } else { "?" };
        let _ = writeln!(out, "{}  final {}{absent} {};\n", f.doc, f.ty, f.name);
    }
    let _ = writeln!(out, "  /// These values with some replaced.\n  {name} copyWith({{");
    for f in fields {
        let _ = writeln!(out, "    {}? {},", f.ty, f.name);
    }
    let _ = writeln!(out, "  }}) =>\n    {name}(");
    for f in fields {
        let _ = writeln!(out, "      {0}: {0} ?? this.{0},", f.name);
    }
    let _ = writeln!(out, "    );\n\n  /// The values between [a] and [b] at [t]; one that only one side has changes in the middle.\n  static {name} lerp({name} a, {name} b, double t) => identical(a, b) ? a : {name}(");
    for f in fields {
        let _ = writeln!(out, "      {}: {},", f.name, f.blend);
    }
    out.push_str("    );\n\n  List<Object?> get _values => [");
    out.push_str(&fields.iter().map(|f| f.name.as_str()).collect::<Vec<_>>().join(", "));
    let _ = writeln!(out, "];\n\n  @override\n  bool operator ==(Object other) => identical(this, other) || other is {name} && sameLook(other._values, _values);\n\n  @override\n  int get hashCode => hashLook(_values);\n\n  @override\n  void debugFillProperties(DiagnosticPropertiesBuilder properties) {{\n    super.debugFillProperties(properties);");
    for f in fields {
        let _ = writeln!(
            out,
            "    properties.add(DiagnosticsProperty('{0}', {0}, defaultValue: {1}));",
            f.name,
            f.fallback.as_deref().unwrap_or("null")
        );
    }
    out.push_str("  }\n}\n");
}

/// `look.g.dart`.
pub(super) fn classes(set: &TokenSet) -> Result<String, Error> {
    let mut out = format!("{HEADER}\nimport 'dart:ui' show lerpDouble;\n\nimport 'package:flutter/foundation.dart';\nimport 'package:flutter/painting.dart';\n\nimport 'look.dart';\nimport 'transition.dart';\n");
    let listed = components(set);
    let whole: Vec<Field> = listed
        .iter()
        .map(|(component, _)| {
            let (name, ty) = (ident(component), class_name(component));
            Field {
                blend: format!("{ty}.lerp(a.{name}, b.{name}, t)"),
                doc: format!("  /// `look.{component}`.\n"),
                fallback: Some(format!("const {ty}()")),
                name,
                ty,
            }
        })
        .collect();
    class(
        &mut out,
        "AlliedLook",
        "What a theme sets for single components alone. A component reads its own value and, where there is none, what it reads\n/// in every other theme. An `AlliedTheme` inside another one gives the same component a second look.",
        &whole,
    );
    for (component, tokens) in listed {
        let fields = tokens
            .iter()
            .map(|token| {
                let (ty, blend) = kind(token)?;
                let name = ident(part(token));
                let mut text = String::new();
                doc(&mut text, token);
                Ok(Field {
                    blend: format!("blendLook(a.{name}, b.{name}, t, {blend})"),
                    doc: text,
                    fallback: None,
                    name,
                    ty: ty.to_owned(),
                })
            })
            .collect::<Result<Vec<_>, Error>>()?;
        class(&mut out, &class_name(&component), &format!("What a theme sets for `{component}`."), &fields);
    }
    Ok(out)
}

/// The value of a look: a size or a text style that names another token is that token's on a phone.
fn value(token: &Token, phone: &TokenSet) -> Result<String, Error> {
    let own = match (&token.alias, token.ty) {
        (Some(target), Type::Dimension | Type::Number | Type::Typography) => {
            phone.get(target).map_or(&token.value, |t| &t.value)
        }
        _ => &token.value,
    };
    match own {
        Value::Dimension(d) => length(*d, &token.path),
        Value::Number(n) => Ok(number(*n)),
        Value::Color(c) => Ok(colour(c)),
        Value::Typography(t) => text_style(t, &token.path),
        Value::Shadow(layers) if layers.iter().any(|s| s.inset) => {
            Err(Error::Emit { what: format!("{} has an inner shadow, which Flutter does not draw", token.path) })
        }
        Value::Shadow(layers) => Ok(shadows(layers)),
        Value::Transition(t) => Ok(transition(t)),
        _ => Err(Error::Emit { what: format!("{} is a {}, which no look holds", token.path, token.ty) }),
    }
}

/// The looks `theme` sets on each ground, as the arguments of `AlliedTokens`; empty where it sets none.
pub(super) fn arguments(base: &Contexts, theme: &Contexts, phone: &TokenSet) -> Result<[String; 2], Error> {
    let on = |base: &TokenSet, theme: &TokenSet| {
        let tokens = set_by(base, theme)?;
        let mut out = String::new();
        for (component, _) in components(base) {
            let own: Vec<&&Token> =
                tokens.iter().filter(|t| t.path.split('.').nth(1) == Some(component.as_str())).collect();
            if own.is_empty() {
                continue;
            }
            let _ = writeln!(out, "    {}: {}(", ident(&component), class_name(&component));
            for token in own {
                let _ = writeln!(out, "      {}: {},", ident(part(token)), value(token, phone)?);
            }
            out.push_str("    ),\n");
        }
        Ok::<String, Error>(if out.is_empty() { out } else { format!("  look: AlliedLook(\n{out}  ),\n") })
    };
    Ok([on(&base.light, &theme.light)?, on(&base.dark, &theme.dark)?])
}
