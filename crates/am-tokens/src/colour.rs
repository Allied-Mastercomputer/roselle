#![allow(
    clippy::unreadable_literal,
    clippy::excessive_precision,
    clippy::many_single_char_names,
    clippy::cast_possible_truncation,
    clippy::cast_sign_loss,
    reason = "colour maths: published matrix constants, the l/a/b and r/g/b axes, rounding of 0..=255 channels"
)]

//! Colour maths for tokens: OKLCH as the source space, sRGB as the display space, WCAG contrast, and nearest matches
//! on the xterm-256 and ANSI-16 palettes by OKLab distance.

use crate::Paint;

/// A colour in OKLCH: perceptual lightness `l` (0–1), chroma `c` (0 up, about 0.4 at most in sRGB) and hue `h` in
/// degrees.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Oklch {
    /// Perceptual lightness, 0 (black) to 1 (white).
    pub l: f64,
    /// Chroma, 0 for a grey.
    pub c: f64,
    /// Hue angle in degrees.
    pub h: f64,
}

/// A colour in OKLab, the rectangular form of [`Oklch`]; distances in it are perceptual.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Oklab {
    /// Perceptual lightness, 0–1.
    pub l: f64,
    /// Green (negative) to red (positive).
    pub a: f64,
    /// Blue (negative) to yellow (positive).
    pub b: f64,
}

/// A gamma-encoded sRGB colour, each channel 0–1 when it is inside the gamut.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Srgb {
    /// Red channel.
    pub r: f64,
    /// Green channel.
    pub g: f64,
    /// Blue channel.
    pub b: f64,
}

/// How far a channel may stray outside 0–1 and still count as inside the gamut (rounding noise).
const GAMUT_EPSILON: f64 = 1e-6;

/// The chroma step below which gamut mapping stops searching.
const CHROMA_PRECISION: f64 = 1e-5;

impl Oklch {
    /// The colour from its three components.
    #[must_use]
    pub const fn new(l: f64, c: f64, h: f64) -> Oklch {
        Oklch { l, c, h }
    }

    /// The same colour in OKLab.
    #[must_use]
    pub fn to_oklab(self) -> Oklab {
        let h = self.h.to_radians();
        Oklab { l: self.l, a: self.c * h.cos(), b: self.c * h.sin() }
    }

    /// The colour in sRGB, unclamped: channels outside 0–1 mean it lies outside the sRGB gamut.
    #[must_use]
    pub fn to_srgb_unclamped(self) -> Srgb {
        self.to_oklab().to_srgb_unclamped()
    }

    /// Whether sRGB can show the colour.
    #[must_use]
    pub fn in_srgb(self) -> bool {
        self.to_srgb_unclamped().in_gamut()
    }

    /// The colour mapped into sRGB: lightness and hue kept, chroma reduced until it fits, then clamped.
    #[must_use]
    pub fn to_srgb(self) -> Srgb {
        let l = self.l.clamp(0.0, 1.0);
        let fitted = Oklch { l, ..self };
        if fitted.in_srgb() {
            return fitted.to_srgb_unclamped().clamped();
        }
        let (mut low, mut high) = (0.0, self.c.max(0.0));
        while high - low > CHROMA_PRECISION {
            let mid = f64::midpoint(low, high);
            if (Oklch { l, c: mid, h: self.h }).in_srgb() {
                low = mid;
            } else {
                high = mid;
            }
        }
        Oklch { l, c: low, h: self.h }.to_srgb_unclamped().clamped()
    }

    /// The colour mapped into sRGB as a 24-bit [`Paint`].
    #[must_use]
    pub fn to_paint(self) -> Paint {
        self.to_srgb().to_paint()
    }
}

impl Oklab {
    /// The same colour in OKLCH (hue 0 for a grey).
    #[must_use]
    pub fn to_oklch(self) -> Oklch {
        let c = self.a.hypot(self.b);
        let h = if c < 1e-9 { 0.0 } else { self.b.atan2(self.a).to_degrees().rem_euclid(360.0) };
        Oklch { l: self.l, c, h }
    }

    /// The colour in sRGB, unclamped.
    #[must_use]
    pub fn to_srgb_unclamped(self) -> Srgb {
        let l_ = self.l + 0.3963377774 * self.a + 0.2158037573 * self.b;
        let m_ = self.l - 0.1055613458 * self.a - 0.0638541728 * self.b;
        let s_ = self.l - 0.0894841775 * self.a - 1.2914855480 * self.b;
        let (l, m, s) = (l_ * l_ * l_, m_ * m_ * m_, s_ * s_ * s_);
        let r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
        let g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
        let b = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
        Srgb { r: encode(r), g: encode(g), b: encode(b) }
    }

    /// The Euclidean distance to `other`, a perceptual colour difference.
    #[must_use]
    pub fn distance(self, other: Oklab) -> f64 {
        ((self.l - other.l).powi(2) + (self.a - other.a).powi(2) + (self.b - other.b).powi(2)).sqrt()
    }
}

impl Srgb {
    /// The colour from 0–255 channels.
    #[must_use]
    pub fn from_u8(r: u8, g: u8, b: u8) -> Srgb {
        Srgb { r: f64::from(r) / 255.0, g: f64::from(g) / 255.0, b: f64::from(b) / 255.0 }
    }

    /// The colour of a [`Paint`]: an RGB paint, or an xterm-256 entry from 16 up (the cube and the grey ramp, which
    /// every terminal shows alike); `None` for the terminal's own colours and the first 16 entries.
    #[must_use]
    pub fn from_paint(paint: Paint) -> Option<Srgb> {
        match paint {
            Paint::Rgb(r, g, b) => Some(Srgb::from_u8(r, g, b)),
            Paint::Indexed(i) if i >= 16 => {
                let (r, g, b) = xterm_rgb(i);
                Some(Srgb::from_u8(r, g, b))
            }
            Paint::Indexed(_) | Paint::Terminal => None,
        }
    }

    /// Whether every channel lies in 0–1.
    #[must_use]
    pub fn in_gamut(self) -> bool {
        [self.r, self.g, self.b].iter().all(|v| (-GAMUT_EPSILON..=1.0 + GAMUT_EPSILON).contains(v))
    }

    /// The colour with each channel clamped to 0–1.
    #[must_use]
    pub fn clamped(self) -> Srgb {
        Srgb { r: self.r.clamp(0.0, 1.0), g: self.g.clamp(0.0, 1.0), b: self.b.clamp(0.0, 1.0) }
    }

    /// The colour as 0–255 channels, clamped and rounded.
    #[must_use]
    pub fn to_u8(self) -> (u8, u8, u8) {
        let q = |v: f64| (v.clamp(0.0, 1.0) * 255.0).round() as u8;
        (q(self.r), q(self.g), q(self.b))
    }

    /// The colour as a 24-bit [`Paint`].
    #[must_use]
    pub fn to_paint(self) -> Paint {
        let (r, g, b) = self.to_u8();
        Paint::Rgb(r, g, b)
    }

    /// The colour in OKLab.
    #[must_use]
    pub fn to_oklab(self) -> Oklab {
        let (r, g, b) = (decode(self.r), decode(self.g), decode(self.b));
        let l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b).cbrt();
        let m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b).cbrt();
        let s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b).cbrt();
        Oklab {
            l: 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            a: 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            b: 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
        }
    }

    /// The colour in OKLCH.
    #[must_use]
    pub fn to_oklch(self) -> Oklch {
        self.to_oklab().to_oklch()
    }

    /// The WCAG 2 relative luminance, 0 (black) to 1 (white).
    #[must_use]
    pub fn luminance(self) -> f64 {
        let c = self.clamped();
        0.2126 * decode(c.r) + 0.7152 * decode(c.g) + 0.0722 * decode(c.b)
    }

    /// The WCAG 2 contrast ratio against `other`, 1 to 21, the same in either order.
    #[must_use]
    pub fn contrast(self, other: Srgb) -> f64 {
        let (a, b) = (self.luminance(), other.luminance());
        (a.max(b) + 0.05) / (a.min(b) + 0.05)
    }

    /// The nearest xterm-256 entry by OKLab distance, among the colour cube and the grey ramp (16–255).
    #[must_use]
    pub fn nearest_256(self) -> u8 {
        let target = self.to_oklab();
        let distance = |i: u8| {
            let (r, g, b) = xterm_rgb(i);
            Srgb::from_u8(r, g, b).to_oklab().distance(target)
        };
        (16..=255u8).min_by(|&x, &y| distance(x).total_cmp(&distance(y))).unwrap_or(16)
    }

    /// The nearest of the 16 ANSI colours (0–15) by OKLab distance, taking the xterm default values.
    #[must_use]
    pub fn nearest_16(self) -> u8 {
        let target = self.to_oklab();
        let distance = |i: u8| {
            let (r, g, b) = ANSI_16[usize::from(i)];
            Srgb::from_u8(r, g, b).to_oklab().distance(target)
        };
        (0..16u8).min_by(|&x, &y| distance(x).total_cmp(&distance(y))).unwrap_or(0)
    }
}

/// The xterm default values of the 16 ANSI colours: black, red, green, yellow, blue, magenta, cyan, white, then the
/// bright eight in the same order.
pub const ANSI_16: [(u8, u8, u8); 16] = [
    (0, 0, 0),
    (205, 0, 0),
    (0, 205, 0),
    (205, 205, 0),
    (0, 0, 238),
    (205, 0, 205),
    (0, 205, 205),
    (229, 229, 229),
    (127, 127, 127),
    (255, 0, 0),
    (0, 255, 0),
    (255, 255, 0),
    (92, 92, 255),
    (255, 0, 255),
    (0, 255, 255),
    (255, 255, 255),
];

/// The RGB value of an xterm-256 entry from 16 up: the 6×6×6 cube (16–231) or the grey ramp (232–255).
#[must_use]
pub fn xterm_rgb(index: u8) -> (u8, u8, u8) {
    const STEPS: [u8; 6] = [0, 95, 135, 175, 215, 255];
    if index >= 232 {
        let v = 8 + (index - 232) * 10;
        return (v, v, v);
    }
    let i = usize::from(index.saturating_sub(16));
    (STEPS[i / 36], STEPS[(i / 6) % 6], STEPS[i % 6])
}

/// The sRGB transfer function: linear light to the encoded channel (the sign kept for out-of-gamut values).
fn encode(v: f64) -> f64 {
    let a = v.abs();
    let e = if a <= 0.0031308 { 12.92 * a } else { 1.055 * a.powf(1.0 / 2.4) - 0.055 };
    e.copysign(v)
}

/// The inverse transfer function: encoded channel to linear light.
fn decode(v: f64) -> f64 {
    let a = v.abs();
    let d = if a <= 0.04045 { a / 12.92 } else { ((a + 0.055) / 1.055).powf(2.4) };
    d.copysign(v)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn close(a: f64, b: f64, tol: f64) -> bool {
        (a - b).abs() <= tol
    }

    #[test]
    fn oklch_reference_colours_land_on_their_srgb_values() {
        assert_eq!(Oklch::new(0.627955, 0.257683, 29.2339).to_paint(), Paint::Rgb(255, 0, 0));
        assert_eq!(Oklch::new(1.0, 0.0, 0.0).to_paint(), Paint::Rgb(255, 255, 255));
        assert_eq!(Oklch::new(0.0, 0.0, 0.0).to_paint(), Paint::Rgb(0, 0, 0));
        let blue = Srgb::from_u8(0, 0, 255).to_oklch();
        assert!(close(blue.l, 0.452014, 1e-4) && close(blue.c, 0.313214, 1e-4) && close(blue.h, 264.052, 1e-2));
    }

    #[test]
    fn srgb_round_trips_through_oklch() {
        for (r, g, b) in [(0x5F, 0xA8, 0xD3), (0x10, 0x12, 0x14), (0xE0, 0x7A, 0x7A), (0xFA, 0xFA, 0xF9)] {
            assert_eq!(Srgb::from_u8(r, g, b).to_oklch().to_paint(), Paint::Rgb(r, g, b));
        }
    }

    #[test]
    fn out_of_gamut_colours_keep_lightness_and_hue_and_lose_chroma() {
        let wild = Oklch::new(0.7, 0.4, 150.0);
        assert!(!wild.in_srgb());
        let mapped = wild.to_srgb();
        assert!(mapped.in_gamut());
        let back = mapped.to_oklch();
        assert!(close(back.l, 0.7, 2e-3) && close(back.h, 150.0, 0.5) && back.c < 0.4);
    }

    #[test]
    fn contrast_follows_the_wcag_examples() {
        let (white, black) = (Srgb::from_u8(255, 255, 255), Srgb::from_u8(0, 0, 0));
        assert!(close(white.contrast(black), 21.0, 1e-9));
        assert!(close(white.contrast(white), 1.0, 1e-9));
        let grey = Srgb::from_u8(0x76, 0x76, 0x76);
        assert!(close(grey.contrast(white), 4.54, 0.01));
        assert!(close(white.contrast(grey), grey.contrast(white), 1e-12));
    }

    #[test]
    fn nearest_matches_pick_the_obvious_entries() {
        assert_eq!(Srgb::from_u8(255, 0, 0).nearest_256(), 196);
        assert_eq!(Srgb::from_u8(0x80, 0x80, 0x80).nearest_256(), 244);
        assert_eq!(Srgb::from_u8(250, 10, 10).nearest_16(), 9);
        assert_eq!(Srgb::from_u8(20, 20, 20).nearest_16(), 0);
        assert_eq!(xterm_rgb(16), (0, 0, 0));
        assert_eq!(xterm_rgb(231), (255, 255, 255));
        assert_eq!(xterm_rgb(196), (255, 0, 0));
        assert_eq!(xterm_rgb(232), (8, 8, 8));
    }

    #[test]
    fn paints_convert_where_their_colour_is_known() {
        assert_eq!(Srgb::from_paint(Paint::Indexed(196)).map(Srgb::to_u8), Some((255, 0, 0)));
        assert_eq!(Srgb::from_paint(Paint::Indexed(3)), None);
        assert_eq!(Srgb::from_paint(Paint::Terminal), None);
    }
}
