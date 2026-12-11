#![allow(
    clippy::cast_possible_truncation,
    clippy::cast_sign_loss,
    clippy::cast_possible_wrap,
    clippy::unreadable_literal,
    reason = "colour maths on 0..=255 channels; colours are written as 0xRRGGBB"
)]

/// How many colours a surface shows.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Depth {
    /// 24-bit RGB.
    True,
    /// The xterm-256 palette.
    Ansi256,
    /// The 16 ANSI colours, as the terminal's own palette shows them.
    Ansi16,
    /// No colour at all: widgets fall back to bold, dim and reverse.
    Mono,
}

/// One colour as a token holds it.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash)]
pub enum Paint {
    /// The surface's own colour (the terminal's default foreground or background).
    #[default]
    Terminal,
    /// A 24-bit colour.
    Rgb(u8, u8, u8),
    /// An entry of the xterm-256 palette.
    Indexed(u8),
}

impl Paint {
    /// The colour written as `0xRRGGBB`.
    #[must_use]
    pub const fn hex(rgb: u32) -> Paint {
        Paint::Rgb((rgb >> 16) as u8, (rgb >> 8) as u8, rgb as u8)
    }

    /// The blend of `self` and `other` at `t` (0 → `self`, 1 → `other`, clamped).
    ///
    /// Only two RGB colours blend; any other pair switches from `self` to `other` at the middle.
    #[must_use]
    pub fn mix(self, other: Paint, t: f64) -> Paint {
        match (self, other) {
            (Paint::Rgb(r1, g1, b1), Paint::Rgb(r2, g2, b2)) => {
                let t = t.clamp(0.0, 1.0);
                let m = |x: u8, y: u8| (f64::from(x) + (f64::from(y) - f64::from(x)) * t).round() as u8;
                Paint::Rgb(m(r1, r2), m(g1, g2), m(b1, b2))
            }
            _ if t < 0.5 => self,
            _ => other,
        }
    }

    /// The nearest xterm-256 entry (the 6×6×6 cube or the grey ramp); a colour that is not RGB stays as it is.
    #[must_use]
    pub fn to_256(self) -> Paint {
        const STEPS: [u8; 6] = [0, 95, 135, 175, 215, 255];
        let Paint::Rgb(r, g, b) = self else { return self };
        let near = |v: u8| (0..6).min_by_key(|&i| (i32::from(STEPS[i]) - i32::from(v)).abs()).unwrap_or(0);
        let (ri, gi, bi) = (near(r), near(g), near(b));
        let dist = |x: (u8, u8, u8)| {
            let d = |p: u8, q: u8| (i32::from(p) - i32::from(q)).pow(2);
            d(x.0, r) + d(x.1, g) + d(x.2, b)
        };
        let avg = (u32::from(r) + u32::from(g) + u32::from(b)) / 3;
        let grey = ((avg as i32 - 8).max(0) / 10).min(23) as u8;
        let gv = 8 + grey * 10;
        if dist((gv, gv, gv)) < dist((STEPS[ri], STEPS[gi], STEPS[bi])) {
            Paint::Indexed(232 + grey)
        } else {
            Paint::Indexed(16 + 36 * ri as u8 + 6 * gi as u8 + bi as u8)
        }
    }

    /// The nearest of the 16 ANSI colours, by their usual xterm values; a colour that is not RGB stays as it is.
    #[must_use]
    pub fn to_16(self) -> Paint {
        const ANSI: [(u8, u8, u8); 16] = [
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
        let Paint::Rgb(r, g, b) = self else { return self };
        let dist = |entry: (u8, u8, u8)| {
            let sq = |p: u8, q: u8| (i32::from(p) - i32::from(q)).pow(2);
            sq(entry.0, r) + sq(entry.1, g) + sq(entry.2, b)
        };
        let near = (0..16).min_by_key(|&i| dist(ANSI[i]));
        Paint::Indexed(near.unwrap_or(0) as u8)
    }

    /// The colour as a surface of `depth` shows it.
    #[must_use]
    pub fn fit(self, depth: Depth) -> Paint {
        match depth {
            Depth::True => self,
            Depth::Ansi256 => self.to_256(),
            Depth::Ansi16 => self.to_16(),
            Depth::Mono => Paint::Terminal,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rgb_blends_and_other_colours_switch_at_the_middle() {
        assert_eq!(Paint::Rgb(0, 0, 0).mix(Paint::Rgb(100, 200, 50), 0.5), Paint::Rgb(50, 100, 25));
        assert_eq!(Paint::Rgb(0, 0, 0).mix(Paint::Rgb(100, 200, 50), 7.0), Paint::Rgb(100, 200, 50));
        assert_eq!(Paint::Indexed(1).mix(Paint::Indexed(2), 0.3), Paint::Indexed(1));
        assert_eq!(Paint::Indexed(1).mix(Paint::Indexed(2), 0.5), Paint::Indexed(2));
    }

    #[test]
    fn fitting_to_256_uses_the_cube_or_the_grey_ramp() {
        assert_eq!(Paint::Rgb(0, 0, 0).to_256(), Paint::Indexed(16));
        assert_eq!(Paint::Rgb(255, 255, 255).to_256(), Paint::Indexed(231));
        assert_eq!(Paint::hex(0x0F111A).to_256(), Paint::Indexed(233));
        assert_eq!(Paint::Indexed(7).to_256(), Paint::Indexed(7));
        assert_eq!(Paint::hex(0xA891F0).fit(Depth::Mono), Paint::Terminal);
        assert_eq!(Paint::hex(0xA891F0).fit(Depth::True), Paint::Rgb(0xA8, 0x91, 0xF0));
    }

    #[test]
    fn fitting_to_16_takes_the_nearest_ansi_colour() {
        assert_eq!(Paint::Rgb(0, 0, 0).to_16(), Paint::Indexed(0));
        assert_eq!(Paint::Rgb(250, 250, 250).to_16(), Paint::Indexed(15));
        assert_eq!(Paint::Rgb(200, 10, 10).fit(Depth::Ansi16), Paint::Indexed(1));
        assert_eq!(Paint::Indexed(141).to_16(), Paint::Indexed(141));
    }
}
