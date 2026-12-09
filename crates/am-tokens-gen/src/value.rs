use std::fmt;

use am_tokens::colour::{Oklch, Srgb};
use serde_json::{Map, Value as Json};

use crate::Error;

/// A token type of the format.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Type {
    /// `color`
    Color,
    /// `dimension`
    Dimension,
    /// `fontFamily`
    FontFamily,
    /// `fontWeight`
    FontWeight,
    /// `duration`
    Duration,
    /// `cubicBezier`
    CubicBezier,
    /// `number`
    Number,
    /// `strokeStyle`
    StrokeStyle,
    /// `border`
    Border,
    /// `transition`
    Transition,
    /// `shadow`
    Shadow,
    /// `gradient` (read as a type, its values not supported)
    Gradient,
    /// `typography`
    Typography,
}

impl Type {
    /// Every type with its name in the format.
    const NAMES: [(Type, &'static str); 13] = [
        (Type::Color, "color"),
        (Type::Dimension, "dimension"),
        (Type::FontFamily, "fontFamily"),
        (Type::FontWeight, "fontWeight"),
        (Type::Duration, "duration"),
        (Type::CubicBezier, "cubicBezier"),
        (Type::Number, "number"),
        (Type::StrokeStyle, "strokeStyle"),
        (Type::Border, "border"),
        (Type::Transition, "transition"),
        (Type::Shadow, "shadow"),
        (Type::Gradient, "gradient"),
        (Type::Typography, "typography"),
    ];

    /// The type named `name` in the format (case-sensitive).
    #[must_use]
    pub fn parse(name: &str) -> Option<Type> {
        Type::NAMES.iter().find(|(_, n)| *n == name).map(|(t, _)| *t)
    }

    /// The type's name in the format.
    #[must_use]
    pub fn name(self) -> &'static str {
        Type::NAMES.iter().find(|(t, _)| *t == self).map_or("", |(_, n)| n)
    }
}

impl fmt::Display for Type {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.name())
    }
}

/// A colour: its OKLCH value (an sRGB source is converted) and its alpha.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Color {
    /// The colour in OKLCH.
    pub oklch: Oklch,
    /// Opacity, 0–1.
    pub alpha: f64,
}

/// The unit of a dimension.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum DimensionUnit {
    /// CSS pixels.
    Px,
    /// Multiples of the root font size.
    Rem,
}

/// A length.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Dimension {
    /// The number.
    pub value: f64,
    /// Its unit.
    pub unit: DimensionUnit,
}

/// A span of time, held in milliseconds.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Duration {
    /// Milliseconds.
    pub ms: f64,
}

/// A line style keyword (`solid`, `dashed`, …).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct StrokeStyle(pub String);

/// A border.
#[derive(Debug, Clone, PartialEq)]
pub struct Border {
    /// Line colour.
    pub color: Color,
    /// Line width.
    pub width: Dimension,
    /// Line style.
    pub style: StrokeStyle,
}

/// A transition.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Transition {
    /// How long it runs.
    pub duration: Duration,
    /// How long it waits first.
    pub delay: Duration,
    /// Its easing curve.
    pub timing: [f64; 4],
}

/// One shadow layer.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Shadow {
    /// Shadow colour.
    pub color: Color,
    /// Horizontal offset.
    pub offset_x: Dimension,
    /// Vertical offset.
    pub offset_y: Dimension,
    /// Blur radius.
    pub blur: Dimension,
    /// Spread distance.
    pub spread: Dimension,
    /// Drawn inside the box.
    pub inset: bool,
}

/// A text style.
#[derive(Debug, Clone, PartialEq)]
pub struct Typography {
    /// Font families, first choice first.
    pub font_family: Vec<String>,
    /// Font size.
    pub font_size: Dimension,
    /// Font weight, 1–1000.
    pub font_weight: u16,
    /// Letter spacing.
    pub letter_spacing: Dimension,
    /// Line height as a multiple of the font size.
    pub line_height: f64,
}

/// A token's value, typed.
#[derive(Debug, Clone, PartialEq)]
pub enum Value {
    /// A colour.
    Color(Color),
    /// A length.
    Dimension(Dimension),
    /// Font families, first choice first.
    FontFamily(Vec<String>),
    /// A font weight, 1–1000.
    FontWeight(u16),
    /// A span of time.
    Duration(Duration),
    /// An easing curve `[x1, y1, x2, y2]`.
    CubicBezier([f64; 4]),
    /// A plain number.
    Number(f64),
    /// A line style.
    StrokeStyle(StrokeStyle),
    /// A border.
    Border(Border),
    /// A transition.
    Transition(Transition),
    /// Shadow layers, bottom first.
    Shadow(Vec<Shadow>),
    /// A text style.
    Typography(Typography),
}

/// The font weight keywords of the format.
const WEIGHTS: [(&str, u16); 18] = [
    ("thin", 100),
    ("hairline", 100),
    ("extra-light", 200),
    ("ultra-light", 200),
    ("light", 300),
    ("normal", 400),
    ("regular", 400),
    ("book", 400),
    ("medium", 500),
    ("semi-bold", 600),
    ("demi-bold", 600),
    ("bold", 700),
    ("extra-bold", 800),
    ("ultra-bold", 800),
    ("black", 900),
    ("heavy", 900),
    ("extra-black", 950),
    ("ultra-black", 950),
];

/// The line style keywords of the format.
const STROKES: [&str; 8] = ["solid", "dashed", "dotted", "double", "groove", "ridge", "outset", "inset"];

/// Parses one value at a token's path.
struct At<'a> {
    path: &'a str,
}

impl At<'_> {
    fn bad<T>(&self, ty: Type, why: &'static str) -> Result<T, Error> {
        Err(Error::BadValue { path: self.path.to_owned(), ty, why })
    }

    fn value(&self, ty: Type, json: &Json) -> Result<Value, Error> {
        Ok(match ty {
            Type::Color => Value::Color(self.color(json)?),
            Type::Dimension => Value::Dimension(self.dimension(json)?),
            Type::FontFamily => Value::FontFamily(self.font_family(json)?),
            Type::FontWeight => Value::FontWeight(self.font_weight(json)?),
            Type::Duration => Value::Duration(self.duration(json)?),
            Type::CubicBezier => Value::CubicBezier(self.cubic_bezier(json)?),
            Type::Number => Value::Number(self.number(ty, json)?),
            Type::StrokeStyle => Value::StrokeStyle(self.stroke_style(json)?),
            Type::Border => Value::Border(self.border(json)?),
            Type::Transition => Value::Transition(self.transition(json)?),
            Type::Shadow => Value::Shadow(self.shadows(json)?),
            Type::Typography => Value::Typography(self.typography(json)?),
            Type::Gradient => return Err(Error::Unsupported { path: self.path.to_owned(), what: "a gradient value" }),
        })
    }

    fn object<'j>(&self, ty: Type, json: &'j Json) -> Result<&'j Map<String, Json>, Error> {
        json.as_object().map_or_else(|| self.bad(ty, "not an object"), Ok)
    }

    fn field<'j>(&self, ty: Type, object: &'j Map<String, Json>, key: &'static str) -> Result<&'j Json, Error> {
        object.get(key).map_or_else(|| self.bad(ty, key), Ok)
    }

    fn number(&self, ty: Type, json: &Json) -> Result<f64, Error> {
        json.as_f64().map_or_else(|| self.bad(ty, "not a number"), Ok)
    }

    fn color(&self, json: &Json) -> Result<Color, Error> {
        let ty = Type::Color;
        let object = self.object(ty, json)?;
        let components =
            self.field(ty, object, "components")?.as_array().map_or_else(|| self.bad(ty, "components"), Ok)?;
        if components.len() != 3 {
            return self.bad(ty, "components must hold three values");
        }
        let mut c = [0.0; 3];
        for (slot, component) in c.iter_mut().zip(components) {
            *slot = match component {
                Json::String(s) if s == "none" => 0.0,
                other => self.number(ty, other)?,
            };
        }
        let alpha = match object.get("alpha") {
            None => 1.0,
            Some(a) => self.number(ty, a)?,
        };
        let oklch = match self.field(ty, object, "colorSpace")?.as_str() {
            Some("oklch") => Oklch::new(c[0], c[1], c[2]),
            Some("srgb") => Srgb { r: c[0], g: c[1], b: c[2] }.to_oklch(),
            _ => {
                return Err(Error::Unsupported {
                    path: self.path.to_owned(),
                    what: "a colour space other than oklch or srgb",
                })
            }
        };
        Ok(Color { oklch, alpha })
    }

    fn dimension(&self, json: &Json) -> Result<Dimension, Error> {
        let ty = Type::Dimension;
        let object = self.object(ty, json)?;
        let value = self.number(ty, self.field(ty, object, "value")?)?;
        let unit = match self.field(ty, object, "unit")?.as_str() {
            Some("px") => DimensionUnit::Px,
            Some("rem") => DimensionUnit::Rem,
            _ => return self.bad(ty, "unit must be px or rem"),
        };
        Ok(Dimension { value, unit })
    }

    fn duration(&self, json: &Json) -> Result<Duration, Error> {
        let ty = Type::Duration;
        let object = self.object(ty, json)?;
        let value = self.number(ty, self.field(ty, object, "value")?)?;
        match self.field(ty, object, "unit")?.as_str() {
            Some("ms") => Ok(Duration { ms: value }),
            Some("s") => Ok(Duration { ms: value * 1000.0 }),
            _ => self.bad(ty, "unit must be ms or s"),
        }
    }

    fn font_family(&self, json: &Json) -> Result<Vec<String>, Error> {
        match json {
            Json::String(s) => Ok(vec![s.clone()]),
            Json::Array(names) if !names.is_empty() => names
                .iter()
                .map(|n| {
                    n.as_str()
                        .map(str::to_owned)
                        .map_or_else(|| self.bad(Type::FontFamily, "a name is not a string"), Ok)
                })
                .collect(),
            _ => self.bad(Type::FontFamily, "not a name or a list of names"),
        }
    }

    fn font_weight(&self, json: &Json) -> Result<u16, Error> {
        let ty = Type::FontWeight;
        if let Json::String(s) = json {
            return WEIGHTS
                .iter()
                .find(|(k, _)| k == s)
                .map(|(_, w)| *w)
                .map_or_else(|| self.bad(ty, "unknown keyword"), Ok);
        }
        json.as_u64()
            .and_then(|w| u16::try_from(w).ok())
            .filter(|w| (1..=1000).contains(w))
            .map_or_else(|| self.bad(ty, "must be a whole number from 1 to 1000"), Ok)
    }

    fn cubic_bezier(&self, json: &Json) -> Result<[f64; 4], Error> {
        let ty = Type::CubicBezier;
        let points =
            json.as_array().filter(|p| p.len() == 4).map_or_else(|| self.bad(ty, "must hold four numbers"), Ok)?;
        let mut out = [0.0; 4];
        for (slot, p) in out.iter_mut().zip(points) {
            *slot = self.number(ty, p)?;
        }
        if !(0.0..=1.0).contains(&out[0]) || !(0.0..=1.0).contains(&out[2]) {
            return self.bad(ty, "x values must lie in 0..1");
        }
        Ok(out)
    }

    fn stroke_style(&self, json: &Json) -> Result<StrokeStyle, Error> {
        match json.as_str() {
            Some(s) if STROKES.contains(&s) => Ok(StrokeStyle(s.to_owned())),
            Some(_) => self.bad(Type::StrokeStyle, "unknown keyword"),
            None => Err(Error::Unsupported { path: self.path.to_owned(), what: "a dash-array stroke style" }),
        }
    }

    fn border(&self, json: &Json) -> Result<Border, Error> {
        let ty = Type::Border;
        let object = self.object(ty, json)?;
        Ok(Border {
            color: self.color(self.field(ty, object, "color")?)?,
            width: self.dimension(self.field(ty, object, "width")?)?,
            style: self.stroke_style(self.field(ty, object, "style")?)?,
        })
    }

    fn transition(&self, json: &Json) -> Result<Transition, Error> {
        let ty = Type::Transition;
        let object = self.object(ty, json)?;
        Ok(Transition {
            duration: self.duration(self.field(ty, object, "duration")?)?,
            delay: self.duration(self.field(ty, object, "delay")?)?,
            timing: self.cubic_bezier(self.field(ty, object, "timingFunction")?)?,
        })
    }

    fn shadows(&self, json: &Json) -> Result<Vec<Shadow>, Error> {
        match json {
            Json::Array(layers) => layers.iter().map(|l| self.shadow(l)).collect(),
            single => Ok(vec![self.shadow(single)?]),
        }
    }

    fn shadow(&self, json: &Json) -> Result<Shadow, Error> {
        let ty = Type::Shadow;
        let object = self.object(ty, json)?;
        Ok(Shadow {
            color: self.color(self.field(ty, object, "color")?)?,
            offset_x: self.dimension(self.field(ty, object, "offsetX")?)?,
            offset_y: self.dimension(self.field(ty, object, "offsetY")?)?,
            blur: self.dimension(self.field(ty, object, "blur")?)?,
            spread: self.dimension(self.field(ty, object, "spread")?)?,
            inset: object.get("inset").and_then(Json::as_bool).unwrap_or(false),
        })
    }

    fn typography(&self, json: &Json) -> Result<Typography, Error> {
        let ty = Type::Typography;
        let object = self.object(ty, json)?;
        Ok(Typography {
            font_family: self.font_family(self.field(ty, object, "fontFamily")?)?,
            font_size: self.dimension(self.field(ty, object, "fontSize")?)?,
            font_weight: self.font_weight(self.field(ty, object, "fontWeight")?)?,
            letter_spacing: self.dimension(self.field(ty, object, "letterSpacing")?)?,
            line_height: self.number(ty, self.field(ty, object, "lineHeight")?)?,
        })
    }
}

impl Value {
    /// The value of type `ty` held in `json` (aliases already resolved), for the token at `path`.
    pub fn parse(ty: Type, json: &Json, path: &str) -> Result<Value, Error> {
        At { path }.value(ty, json)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn parse(ty: &str, json: &Json) -> Result<Value, Error> {
        Value::parse(Type::parse(ty).unwrap(), json, "t")
    }

    #[test]
    fn types_round_trip_their_names() {
        for (ty, name) in Type::NAMES {
            assert_eq!(Type::parse(name), Some(ty));
            assert_eq!(ty.to_string(), name);
        }
        assert_eq!(Type::parse("Color"), None);
    }

    #[test]
    fn simple_values_parse() {
        let Value::Color(c) =
            parse("color", &json!({ "colorSpace": "oklch", "components": [0.5, 0.1, "none"], "alpha": 0.5 })).unwrap()
        else {
            panic!("not a colour")
        };
        assert_eq!((c.oklch, c.alpha), (Oklch::new(0.5, 0.1, 0.0), 0.5));
        let Value::Color(red) = parse("color", &json!({ "colorSpace": "srgb", "components": [1, 0, 0] })).unwrap()
        else {
            panic!("not a colour")
        };
        assert_eq!(red.oklch.to_paint(), am_tokens::Paint::Rgb(255, 0, 0));
        assert_eq!(
            parse("dimension", &json!({ "value": 1.5, "unit": "rem" })).unwrap(),
            Value::Dimension(Dimension { value: 1.5, unit: DimensionUnit::Rem })
        );
        assert_eq!(
            parse("duration", &json!({ "value": 0.2, "unit": "s" })).unwrap(),
            Value::Duration(Duration { ms: 200.0 })
        );
        assert_eq!(parse("fontWeight", &json!("semi-bold")).unwrap(), Value::FontWeight(600));
        assert_eq!(parse("fontWeight", &json!(450)).unwrap(), Value::FontWeight(450));
        assert_eq!(parse("fontFamily", &json!("Inter")).unwrap(), Value::FontFamily(vec!["Inter".into()]));
        assert_eq!(parse("cubicBezier", &json!([0.2, 0, 0, 1])).unwrap(), Value::CubicBezier([0.2, 0.0, 0.0, 1.0]));
        assert_eq!(parse("strokeStyle", &json!("dashed")).unwrap(), Value::StrokeStyle(StrokeStyle("dashed".into())));
    }

    #[test]
    fn composites_parse() {
        let px = |v: f64| json!({ "value": v, "unit": "px" });
        let ink = json!({ "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.2 });
        let Value::Shadow(layers) = parse(
            "shadow",
            &json!([{ "color": ink, "offsetX": px(0.0), "offsetY": px(1.0), "blur": px(2.0), "spread": px(0.0) },
                    { "color": ink, "offsetX": px(0.0), "offsetY": px(4.0), "blur": px(8.0), "spread": px(0.0), "inset": true }]),
        )
        .unwrap() else {
            panic!("not a shadow")
        };
        assert_eq!(layers.len(), 2);
        assert!(layers[1].inset && !layers[0].inset);
        let Value::Typography(t) = parse(
            "typography",
            &json!({ "fontFamily": ["Noto Serif SC", "serif"], "fontSize": px(18.0), "fontWeight": 400,
                     "letterSpacing": px(0.0), "lineHeight": 1.8 }),
        )
        .unwrap() else {
            panic!("not a typography")
        };
        assert_eq!((t.font_family.len(), t.font_weight, t.line_height), (2, 400, 1.8));
        let Value::Transition(tr) = parse(
            "transition",
            &json!({ "duration": { "value": 200, "unit": "ms" }, "delay": { "value": 0, "unit": "ms" }, "timingFunction": [0.2, 0, 0, 1] }),
        )
        .unwrap() else {
            panic!("not a transition")
        };
        assert_eq!(tr.duration.ms, 200.0);
        assert!(parse("border", &json!({ "color": ink, "width": px(1.0), "style": "solid" })).is_ok());
    }

    #[test]
    fn bad_values_are_refused() {
        assert!(matches!(parse("dimension", &json!({ "value": 1, "unit": "em" })), Err(Error::BadValue { .. })));
        assert!(matches!(parse("fontWeight", &json!("Bold")), Err(Error::BadValue { .. })));
        assert!(matches!(parse("fontWeight", &json!(1001)), Err(Error::BadValue { .. })));
        assert!(matches!(parse("cubicBezier", &json!([1.5, 0, 0, 1])), Err(Error::BadValue { .. })));
        assert!(matches!(
            parse("color", &json!({ "colorSpace": "p3", "components": [1, 0, 0] })),
            Err(Error::Unsupported { .. })
        ));
        assert!(matches!(
            parse("color", &json!({ "colorSpace": "oklch", "components": [1, 0] })),
            Err(Error::BadValue { .. })
        ));
        assert!(matches!(parse("gradient", &json!([])), Err(Error::Unsupported { .. })));
    }
}
