use crate::{Depth, Paint, Palette, TokenLook, TokenTheme, MONO, NEUTRAL, SHARED_THEMES, SHARED_TOKENS};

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
    /// The full terminal look: every colour role at each depth, the text roles.
    pub tokens: &'static TokenTheme,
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
            (Depth::Ansi16, shade) => self.tokens_on(shade).roles.palette(Depth::Ansi16),
        };
        Look { palette, mono: depth == Depth::Mono, ground: ground && depth != Depth::Mono }
    }
}

impl Theme {
    /// The full terminal look on a ground of `shade`.
    #[must_use]
    pub fn tokens_on(&self, shade: Shade) -> &'static TokenLook {
        match shade {
            Shade::Dark => &self.tokens.dark,
            Shade::Light => &self.tokens.light,
        }
    }
}

/// The shared theme called `name`.
#[must_use]
pub fn shared(name: &str) -> Option<&'static Theme> {
    SHARED_THEMES.iter().copied().find(|theme| theme.name == name)
}

/// The full terminal look of the shared theme called `name`.
#[must_use]
pub fn shared_tokens(name: &str) -> Option<&'static TokenTheme> {
    SHARED_TOKENS.iter().copied().find(|theme| theme.name == name)
}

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

    /// Offer the shared themes called `names`, in that order, ahead of the built-in one; a name that is no shared theme
    /// is left out.
    #[must_use]
    pub fn with_shared(self, names: &[&str]) -> Self {
        names.iter().filter_map(|name| shared(name)).fold(self, Themes::with)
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
    fn shared_themes_are_found_by_name_and_unknown_names_are_left_out() {
        for theme in SHARED_THEMES {
            assert!(shared(theme.name).is_some_and(|found| found == *theme));
            assert_eq!(Themes::default().with_shared(&[theme.name]).position(theme.name), Some(0));
        }
        assert_eq!(SHARED_THEMES.len(), SHARED_TOKENS.len());
        assert!(SHARED_THEMES.iter().all(|theme| shared_tokens(theme.name).is_some()));
        assert!(shared("no-such-theme").is_none() && shared_tokens("no-such-theme").is_none());
        assert_eq!(Themes::default().with_shared(&["no-such-theme"]), Themes::default());
    }

    #[test]
    fn every_theme_palette_is_its_tokens_palette() {
        for theme in SHARED_THEMES.iter().copied().chain([&NEUTRAL]) {
            for (shade, true_palette, table) in
                [(Shade::Dark, theme.dark, theme.dark_256), (Shade::Light, theme.light, theme.light_256)]
            {
                let roles = theme.tokens_on(shade).roles;
                assert_eq!(roles.palette(Depth::True), true_palette, "{} {shade:?}", theme.name);
                assert_eq!(roles.palette(Depth::Ansi256), table.map(Paint::to_256), "{} {shade:?} 256", theme.name);
                let sixteen = theme.look(Depth::Ansi16, shade, true).palette;
                assert!(sixteen.roles().all(|(_, c)| matches!(c, Paint::Indexed(0..=15))), "{}", theme.name);
            }
        }
    }

    #[test]
    fn every_shared_theme_draws_the_app_side_roles() {
        for theme in SHARED_TOKENS.iter().copied().chain([&crate::NEUTRAL_TOKENS]) {
            for look in [theme.dark, theme.light] {
                let r = look.roles;
                for (name, role) in [
                    ("studio_finding_block", r.studio_finding_block),
                    ("studio_chapter_done", r.studio_chapter_done),
                    ("studio_timeline", r.studio_timeline),
                    ("text_gloss", r.text_gloss),
                    ("wordmark_from", r.wordmark_from),
                ] {
                    assert!(matches!(role.rgb, Paint::Rgb(..)), "{} leaves {name} to the terminal", theme.name);
                }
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
