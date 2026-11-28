#![allow(clippy::unreadable_literal, reason = "colours are written as 0xRRGGBB")]

use crate::{Depth, Paint, Palette};

/// The ground a surface has, or the one the user picked.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Shade {
    Dark,
    Light,
}

/// A named theme: one palette per shade, in truecolor and as a fixed xterm-256 table.
///
/// The 256 tables are written by hand rather than fitted, so they stay readable and are tested.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Theme {
    /// The name a user selects it by.
    pub name: &'static str,
    pub dark: Palette,
    pub light: Palette,
    pub dark_256: Palette,
    pub light_256: Palette,
}

/// A theme resolved for one surface.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Look {
    pub palette: Palette,
    /// No colours: widgets speak in bold, dim and reverse instead.
    pub mono: bool,
    /// `bg0` is painted; otherwise the surface's own ground shows wherever no surface role is filled.
    pub ground: bool,
}

impl Theme {
    /// The look for a surface of `depth` and `shade`; `ground` asks for `bg0` to be painted.
    ///
    /// A 256 table's roles are fitted once more, so a role left in RGB still lands on the palette.
    #[must_use]
    pub fn look(&self, depth: Depth, shade: Shade, ground: bool) -> Look {
        let palette = match (depth, shade) {
            (Depth::Mono, _) => MONO,
            (Depth::True, Shade::Dark) => self.dark,
            (Depth::True, Shade::Light) => self.light,
            (Depth::Ansi256, Shade::Dark) => self.dark_256.map(Paint::to_256),
            (Depth::Ansi256, Shade::Light) => self.light_256.map(Paint::to_256),
        };
        Look { palette, mono: depth == Depth::Mono, ground: ground && depth != Depth::Mono }
    }
}

const fn rgb(hex: u32) -> Paint {
    Paint::hex(hex)
}

const fn ix(i: u8) -> Paint {
    Paint::Indexed(i)
}

const NEUTRAL_DARK: Palette = Palette {
    bg0: rgb(0x101214),
    bg1: rgb(0x17191C),
    bg2: rgb(0x1F2226),
    bg3: rgb(0x2A2E33),
    rule: rgb(0x24272B),
    rule_hi: rgb(0x383D44),
    t1: rgb(0xE4E6E9),
    t2: rgb(0xA4A9B0),
    t3: rgb(0x6C727A),
    accent: rgb(0x5FA8D3),
    accent_hi: rgb(0xA6D4EE),
    gold: rgb(0xD9B45A),
    run: rgb(0x6FA0E8),
    ok: rgb(0x7DBA8A),
    fail: rgb(0xE07A7A),
    warn: rgb(0xD9995A),
    info: rgb(0x7CBFB8),
    diff_add: rgb(0x1C2E22),
    diff_del: rgb(0x3A2426),
    selection: rgb(0x2C3A4A),
    input_border: rgb(0x485058),
    float_bg: rgb(0x1A1C20),
    section: rgb(0x6C9CC0),
    diff_add_word: rgb(0x2C5238),
    diff_del_word: rgb(0x643238),
    gloss: rgb(0x8A9099),
    gutter_block: rgb(0xCC6666),
    gutter_warn: rgb(0xC48A50),
    gutter_stale: rgb(0x5A6068),
    logo_from: rgb(0x3F7FBF),
    logo_to: rgb(0x5FBFBF),
    logo_sheen: rgb(0xEAF4FA),
};

const NEUTRAL_LIGHT: Palette = Palette {
    bg0: rgb(0xFAFAF9),
    bg1: rgb(0xF1F1EF),
    bg2: rgb(0xE6E6E3),
    bg3: rgb(0xD8D8D4),
    rule: rgb(0xDCDCD8),
    rule_hi: rgb(0xB8B8B3),
    t1: rgb(0x24272B),
    t2: rgb(0x585D64),
    t3: rgb(0x8C9096),
    accent: rgb(0x2A6F9E),
    accent_hi: rgb(0x1B5580),
    gold: rgb(0x946C12),
    run: rgb(0x2F63B8),
    ok: rgb(0x37804F),
    fail: rgb(0xB54444),
    warn: rgb(0xA35F1F),
    info: rgb(0x2B7670),
    diff_add: rgb(0xE2F0E5),
    diff_del: rgb(0xF5E0E0),
    selection: rgb(0xCCDCEB),
    input_border: rgb(0xA6A6A0),
    float_bg: rgb(0xFDFDFC),
    section: rgb(0x356E96),
    diff_add_word: rgb(0xC2E3CA),
    diff_del_word: rgb(0xEFC0C0),
    gloss: rgb(0x72767D),
    gutter_block: rgb(0xA33A3A),
    gutter_warn: rgb(0x965618),
    gutter_stale: rgb(0xA2A5AA),
    logo_from: rgb(0x3F7FBF),
    logo_to: rgb(0x5FBFBF),
    logo_sheen: rgb(0xEAF4FA),
};

const NEUTRAL_DARK_256: Palette = Palette {
    bg0: ix(233),
    bg1: ix(234),
    bg2: ix(235),
    bg3: ix(237),
    rule: ix(236),
    rule_hi: ix(239),
    t1: ix(254),
    t2: ix(248),
    t3: ix(243),
    accent: ix(74),
    accent_hi: ix(153),
    gold: ix(179),
    run: ix(75),
    ok: ix(108),
    fail: ix(174),
    warn: ix(173),
    info: ix(109),
    diff_add: ix(22),
    diff_del: ix(52),
    selection: ix(238),
    input_border: ix(240),
    float_bg: ix(235),
    section: ix(67),
    diff_add_word: ix(28),
    diff_del_word: ix(88),
    gloss: ix(245),
    gutter_block: ix(167),
    gutter_warn: ix(173),
    gutter_stale: ix(240),
    logo_from: rgb(0x3F7FBF),
    logo_to: rgb(0x5FBFBF),
    logo_sheen: rgb(0xEAF4FA),
};

const NEUTRAL_LIGHT_256: Palette = Palette {
    bg0: ix(231),
    bg1: ix(255),
    bg2: ix(254),
    bg3: ix(252),
    rule: ix(252),
    rule_hi: ix(248),
    t1: ix(235),
    t2: ix(240),
    t3: ix(245),
    accent: ix(24),
    accent_hi: ix(25),
    gold: ix(136),
    run: ix(26),
    ok: ix(29),
    fail: ix(131),
    warn: ix(130),
    info: ix(30),
    diff_add: ix(194),
    diff_del: ix(224),
    selection: ix(153),
    input_border: ix(249),
    float_bg: ix(231),
    section: ix(24),
    diff_add_word: ix(151),
    diff_del_word: ix(217),
    gloss: ix(244),
    gutter_block: ix(131),
    gutter_warn: ix(130),
    gutter_stale: ix(248),
    logo_from: rgb(0x3F7FBF),
    logo_to: rgb(0x5FBFBF),
    logo_sheen: rgb(0xEAF4FA),
};

/// Neutral, the built-in theme: graphite grounds with a blue accent; on a light ground, paper grey with the same roles.
pub const NEUTRAL: Theme = Theme {
    name: "neutral",
    dark: NEUTRAL_DARK,
    light: NEUTRAL_LIGHT,
    dark_256: NEUTRAL_DARK_256,
    light_256: NEUTRAL_LIGHT_256,
};

/// Every role is the surface's own colour.
pub const MONO: Palette = Palette {
    bg0: Paint::Terminal,
    bg1: Paint::Terminal,
    bg2: Paint::Terminal,
    bg3: Paint::Terminal,
    rule: Paint::Terminal,
    rule_hi: Paint::Terminal,
    t1: Paint::Terminal,
    t2: Paint::Terminal,
    t3: Paint::Terminal,
    accent: Paint::Terminal,
    accent_hi: Paint::Terminal,
    gold: Paint::Terminal,
    run: Paint::Terminal,
    ok: Paint::Terminal,
    fail: Paint::Terminal,
    warn: Paint::Terminal,
    info: Paint::Terminal,
    diff_add: Paint::Terminal,
    diff_del: Paint::Terminal,
    selection: Paint::Terminal,
    input_border: Paint::Terminal,
    float_bg: Paint::Terminal,
    section: Paint::Terminal,
    diff_add_word: Paint::Terminal,
    diff_del_word: Paint::Terminal,
    gloss: Paint::Terminal,
    gutter_block: Paint::Terminal,
    gutter_warn: Paint::Terminal,
    gutter_stale: Paint::Terminal,
    logo_from: Paint::Terminal,
    logo_to: Paint::Terminal,
    logo_sheen: Paint::Terminal,
};

/// The themes a frontend offers, in the order a picker lists them: the app's own in the order it added them, then the
/// built-in [`NEUTRAL`]. The first is the default.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Themes {
    list: Vec<&'static Theme>,
}

impl Default for Themes {
    fn default() -> Self {
        Themes { list: vec![&NEUTRAL] }
    }
}

impl Themes {
    /// Offer `theme` ahead of the built-in one; a theme of the same name is replaced in place.
    #[must_use]
    pub fn with(mut self, theme: &'static Theme) -> Self {
        if let Some(slot) = self.list.iter_mut().find(|t| t.name == theme.name) {
            *slot = theme;
        } else {
            self.list.insert(self.list.len() - 1, theme);
        }
        self
    }

    /// Every theme on offer, the default first.
    pub fn iter(&self) -> impl Iterator<Item = &'static Theme> + '_ {
        self.list.iter().copied()
    }

    /// The default theme.
    #[must_use]
    pub fn first(&self) -> &'static Theme {
        self.list[0]
    }

    /// Where the theme called `name` is in [`Themes::iter`].
    #[must_use]
    pub fn position(&self, name: &str) -> Option<usize> {
        self.list.iter().position(|t| t.name == name)
    }

    /// The theme called `name`.
    #[must_use]
    pub fn by_name(&self, name: &str) -> Option<&'static Theme> {
        self.position(name).map(|i| self.list[i])
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_256_tables_are_fixed_and_the_truecolor_roles_are_distinct() {
        assert_eq!(NEUTRAL.look(Depth::Ansi256, Shade::Dark, true).palette.accent, Paint::Indexed(74));
        assert_eq!(NEUTRAL.look(Depth::Ansi256, Shade::Light, true).palette.accent, Paint::Indexed(24));
        for palette in [NEUTRAL.dark, NEUTRAL.light] {
            for (name, colour) in palette.roles() {
                assert_eq!(palette.name_of(colour), Some(name), "{name} shares its colour with an earlier role");
            }
        }
    }

    #[test]
    fn mono_has_no_colour_and_no_ground() {
        let look = NEUTRAL.look(Depth::Mono, Shade::Light, true);
        assert!(look.mono && !look.ground);
        assert!(look.palette.roles().all(|(_, c)| c == Paint::Terminal));
        assert!(NEUTRAL.look(Depth::True, Shade::Dark, true).ground);
    }

    #[test]
    fn app_themes_come_first_and_the_neutral_one_last() {
        const OTHER: Theme = Theme { name: "other", ..NEUTRAL };
        const DUSK: Theme = Theme { name: "dusk", ..NEUTRAL };
        assert_eq!(Themes::default().first().name, "neutral");
        let themes = Themes::default().with(&OTHER).with(&DUSK).with(&OTHER);
        assert_eq!(themes.iter().map(|t| t.name).collect::<Vec<_>>(), ["other", "dusk", "neutral"]);
        assert_eq!(themes.first().name, "other");
        assert_eq!(themes.by_name("dusk").map(|t| t.name), Some("dusk"));
        assert_eq!(themes.position("neutral"), Some(2));
        assert_eq!(themes.by_name("missing"), None);
    }
}
