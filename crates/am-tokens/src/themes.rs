use crate::{Depth, Paint, Palette, NEUTRAL};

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
