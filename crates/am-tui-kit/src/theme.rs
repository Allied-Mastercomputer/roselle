//! The ratatui side of the design tokens (`am-tokens`): the [`Theme`] widgets draw with, the terminal's
//! capabilities and the themes on offer, fixed once per process, and the conversions between [`Paint`] and ratatui's
//! [`Color`]. No other module names a ratatui colour; widgets ask for roles (`t1`, `accent`, `fail`) and the style
//! helpers below.
//!
//! Every theme on offer is resolved once from [`Caps`]: truecolor, the theme's fixed xterm-256 table, or monochrome
//! (`NO_COLOR`, `TERM=dumb`), where the style helpers answer in bold, dim and reverse. [`select`] switches between
//! them while the app runs.
#![allow(
    clippy::cast_precision_loss,
    clippy::unreadable_literal,
    reason = "colour maths on 0..=255 channels; colours are written as 0xRRGGBB"
)]

use am_tokens::{Attrs, Glyph, Glyphs, Look, Paint, Palette, Roles, TextRole, TextRoles, GLYPHS};
use ratatui::style::{Color, Modifier, Style};
use std::ops::Deref;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::OnceLock;

pub use am_tokens::{Depth, Shade, Themes};

/// How pictures are drawn: as pixels (kitty graphics protocol) or as box-drawing text.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Graphics {
    Text,
    Kitty,
}

/// What the terminal can do, decided once at start (`caps::probe`); tests use `Caps::text()`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Caps {
    pub depth: Depth,
    pub shade: Shade,
    pub graphics: Graphics,
    /// Paint `bg0` (true) or leave the terminal's own ground.
    pub ground: bool,
    /// The terminal's cell in pixels, when it said (kitty probe).
    pub cell_px: Option<(u16, u16)>,
    /// The terminal shows Unicode glyphs; without it they fall back to ASCII.
    pub unicode: bool,
}

impl Caps {
    /// The deterministic capabilities of every snapshot: truecolor, dark, text-tier map, painted ground.
    #[must_use]
    pub const fn text() -> Caps {
        Caps {
            depth: Depth::True,
            shade: Shade::Dark,
            graphics: Graphics::Text,
            ground: true,
            cell_px: None,
            unicode: true,
        }
    }
}

/// A resolved theme in ratatui colours. Its palette roles are reached through `Deref` (`t.accent`, `t.t3`); every
/// colour role of the token set is in [`Theme::roles`], the text roles in [`Theme::text`] (drawn with
/// [`Theme::style`]) and the glyph sets in [`Theme::glyphs`] (drawn with [`Theme::glyph`]).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Theme {
    pub palette: Palette<Color>,
    /// Every colour role of the token set, at the terminal's depth.
    pub roles: Roles<Color>,
    /// The text roles: a colour at each depth and the attributes drawn with it, or in mono.
    pub text: TextRoles,
    /// The glyph sets.
    pub glyphs: Glyphs,
    /// The depth the text roles are drawn at.
    pub depth: Depth,
    /// Glyphs are drawn in Unicode; otherwise in their ASCII fallback.
    pub unicode: bool,
    /// No colours: the style helpers use modifiers instead.
    pub mono: bool,
    /// The screen's ground (`bg0`) is painted; otherwise the terminal's own background shows under everything that
    /// is not a surface (cards, side columns, tiles and the selection band stay filled).
    pub ground: bool,
}

impl Deref for Theme {
    type Target = Palette<Color>;

    fn deref(&self) -> &Palette<Color> {
        &self.palette
    }
}

impl Theme {
    /// `theme` for a terminal: at the terminal's depth and shade, on its ground.
    #[must_use]
    pub fn resolve(theme: &am_tokens::Theme, caps: &Caps) -> Theme {
        Theme::from_look(theme, &theme.look(caps.depth, caps.shade, caps.ground), caps.depth, caps.shade, caps.unicode)
    }

    fn from_look(theme: &am_tokens::Theme, look: &Look, depth: Depth, shade: Shade, unicode: bool) -> Theme {
        let tokens = theme.tokens_on(shade);
        Theme {
            palette: look.palette.map(color),
            roles: tokens.roles.map(|p| color(p.at(depth))),
            text: tokens.text,
            glyphs: GLYPHS,
            depth,
            unicode,
            mono: look.mono,
            ground: look.ground,
        }
    }

    /// A text role as a style: its colour at the theme's depth with its attributes, or in mono its mono attributes.
    #[must_use]
    pub fn style(&self, role: TextRole) -> Style {
        if self.mono {
            modifiers(Style::new(), role.mono)
        } else {
            modifiers(Style::new().fg(color(role.paint.at(self.depth))), role.attrs)
        }
    }

    /// A glyph set's characters as this terminal draws them: Unicode, or the ASCII fallback.
    #[must_use]
    pub fn glyph(&self, glyph: Glyph) -> &'static str {
        glyph.pick(self.unicode)
    }

    /// The role a colour is (style snapshots): a palette role ("t1", "bg1"), else a token role ("studio.chapter.done");
    /// "-" for the terminal's own, "mix" for any other colour (a blend in flight, a mascot pixel).
    #[must_use]
    pub fn name_of(&self, c: Color) -> &'static str {
        if c == Color::Reset {
            return "-";
        }
        self.palette
            .name_of(c)
            .or_else(|| self.roles.roles().find(|(_, x)| *x == c).map(|(name, _)| name))
            .unwrap_or("mix")
    }

    // ---- styles: the kit asks for roles, the theme answers in colours or (mono) in modifiers ----

    /// Title: `t1` bold.
    #[must_use]
    pub fn title(&self) -> Style {
        Style::new().fg(self.t1).add_modifier(Modifier::BOLD)
    }

    /// Body text: `t1`.
    #[must_use]
    pub fn body(&self) -> Style {
        Style::new().fg(self.t1)
    }

    /// Secondary text in `t2`: labels, table cells that are not the point.
    #[must_use]
    pub fn label(&self) -> Style {
        Style::new().fg(self.t2)
    }

    /// Caption in `t3` (dim in mono): units, timestamps, hints, placeholders.
    #[must_use]
    pub fn caption(&self) -> Style {
        if self.mono {
            Style::new().add_modifier(Modifier::DIM)
        } else {
            Style::new().fg(self.t3)
        }
    }

    /// A state hue as foreground (in mono: bold for the loud states, plain otherwise).
    #[must_use]
    pub fn hue(&self, c: Color) -> Style {
        if !self.mono {
            Style::new().fg(c)
        } else if c == self.fail || c == self.gold || c == self.accent {
            Style::new().add_modifier(Modifier::BOLD)
        } else {
            Style::new()
        }
    }

    /// A surface fill (nothing in mono or on the terminal's own ground).
    #[must_use]
    pub fn surface(&self, c: Color) -> Style {
        if self.mono || (c == self.bg0 && !self.ground) {
            Style::new()
        } else {
            Style::new().bg(c)
        }
    }

    /// The selection band under the cursor (`bg3`; reversed in mono).
    #[must_use]
    pub fn selected(&self) -> Style {
        if self.mono {
            Style::new().add_modifier(Modifier::REVERSED)
        } else {
            Style::new().bg(self.bg3)
        }
    }
}

/// `attrs` added to `style`.
fn modifiers(style: Style, attrs: Attrs) -> Style {
    let mut m = Modifier::empty();
    for (on, bit) in [
        (attrs.bold, Modifier::BOLD),
        (attrs.dim, Modifier::DIM),
        (attrs.italic, Modifier::ITALIC),
        (attrs.underline, Modifier::UNDERLINED),
        (attrs.reverse, Modifier::REVERSED),
        (attrs.strike, Modifier::CROSSED_OUT),
    ] {
        if on {
            m |= bit;
        }
    }
    style.add_modifier(m)
}

/// A token colour in ratatui.
#[must_use]
pub const fn color(p: Paint) -> Color {
    match p {
        Paint::Terminal => Color::Reset,
        Paint::Rgb(r, g, b) => Color::Rgb(r, g, b),
        Paint::Indexed(i) => Color::Indexed(i),
    }
}

/// A pet's colour as the terminal shows it: the nearest of 256 on a 256-colour terminal, else as drawn.
#[must_use]
pub fn sprite_colour(p: Paint) -> Color {
    match caps().depth {
        Depth::Ansi256 => color(p.to_256()),
        Depth::Ansi16 => color(p.to_16()),
        Depth::True | Depth::Mono => color(p),
    }
}

/// A ratatui colour as a token colour; the sixteen named colours, which no theme uses, read as the terminal's own.
#[must_use]
pub const fn paint(c: Color) -> Paint {
    match c {
        Color::Rgb(r, g, b) => Paint::Rgb(r, g, b),
        Color::Indexed(i) => Paint::Indexed(i),
        _ => Paint::Terminal,
    }
}

struct Installed {
    caps: Caps,
    themes: Themes,
    /// Each theme on offer resolved for `caps`, and in full RGB.
    resolved: Vec<(Theme, Theme)>,
    current: AtomicUsize,
}

impl Installed {
    fn new(caps: Caps, themes: Themes) -> Installed {
        let resolved = themes
            .iter()
            .map(|t| {
                let full =
                    Theme::from_look(t, &t.look(Depth::True, caps.shade, true), Depth::True, caps.shade, caps.unicode);
                (Theme::resolve(t, &caps), full)
            })
            .collect();
        Installed { caps, themes, resolved, current: AtomicUsize::new(0) }
    }

    fn pair(&self) -> &(Theme, Theme) {
        &self.resolved[self.current.load(Ordering::Relaxed)]
    }
}

static INSTALLED: OnceLock<Installed> = OnceLock::new();

/// Fix the capabilities and the themes on offer for this process (the first call wins); the first theme is in use.
/// Before any call, the capabilities come from the environment and the built-in theme is used.
pub fn install(caps: Caps, themes: Themes) {
    let _ = INSTALLED.set(Installed::new(caps, themes));
}

fn installed() -> &'static Installed {
    INSTALLED.get_or_init(|| {
        let caps = Caps {
            depth: env_depth(),
            shade: env_shade(None).unwrap_or(Shade::Dark),
            unicode: env_unicode(),
            ..Caps::text()
        };
        Installed::new(caps, Themes::default())
    })
}

/// Use the theme called `name` from the next frame on; an unknown name is refused and changes nothing.
#[must_use]
pub fn select(name: &str) -> bool {
    let i = installed();
    i.themes.position(name).inspect(|&at| i.current.store(at, Ordering::Relaxed)).is_some()
}

/// The themes on offer.
#[must_use]
pub fn themes() -> &'static Themes {
    &installed().themes
}

/// The capabilities in use.
#[must_use]
pub fn caps() -> &'static Caps {
    &installed().caps
}

/// Colour depth from the environment: `COLORTERM` truecolor/24bit → true; `NO_COLOR` / `TERM=dumb` → mono; a
/// 16-colour `TERM` (`*-16color`, `linux`, `ansi`, `vt100`) → 16; else 256.
#[must_use]
pub fn env_depth() -> Depth {
    let var = |k: &str| std::env::var(k).ok().filter(|v| !v.is_empty());
    if var("COLORTERM").is_some_and(|v| matches!(v.to_ascii_lowercase().as_str(), "truecolor" | "24bit")) {
        return Depth::True;
    }
    let term = var("TERM").unwrap_or_default();
    if var("NO_COLOR").is_some() || term == "dumb" {
        return Depth::Mono;
    }
    if term.ends_with("-16color") || matches!(term.as_str(), "linux" | "ansi" | "vt100" | "vt220") {
        return Depth::Ansi16;
    }
    Depth::Ansi256
}

/// Unicode from the environment: not on the Linux console or a dumb terminal, nor when the locale (`LC_ALL`, else
/// `LC_CTYPE`, else `LANG`) names no UTF-8; an unset locale is taken as UTF-8.
#[must_use]
pub fn env_unicode() -> bool {
    let var = |k: &str| std::env::var(k).ok().filter(|v| !v.is_empty());
    if var("TERM").is_some_and(|t| matches!(t.as_str(), "linux" | "dumb" | "vt100" | "vt220")) {
        return false;
    }
    ["LC_ALL", "LC_CTYPE", "LANG"].iter().find_map(|k| var(k)).is_none_or(|locale| {
        let l = locale.to_ascii_lowercase();
        l.contains("utf-8") || l.contains("utf8")
    })
}

/// Light or dark from the environment: the app's variable `var` (`light` or `dark`), else `COLORFGBG` ("15;0": the
/// last field is the background; 0–6 and 8 are dark).
#[must_use]
pub fn env_shade(var: Option<&str>) -> Option<Shade> {
    if let Some(v) = var.and_then(|k| std::env::var(k).ok()) {
        match v.to_ascii_lowercase().as_str() {
            "light" => return Some(Shade::Light),
            "dark" => return Some(Shade::Dark),
            _ => {}
        }
    }
    let fgbg = std::env::var("COLORFGBG").ok()?;
    let bg: u8 = fgbg.rsplit(';').next()?.trim().parse().ok()?;
    Some(if matches!(bg, 0..=6 | 8) { Shade::Dark } else { Shade::Light })
}

/// The OSC 11 reply's colour ("rgb:1e1e/1e1e/2e2e") → light when its luminance is above the middle.
#[must_use]
pub fn shade_of_osc11(reply: &str) -> Option<Shade> {
    let body = reply.split("rgb:").nth(1)?;
    let mut ch = body.split(['/', '\x07', '\x1b']).take(3).map(|h| {
        let h = h.trim();
        let v = u32::from_str_radix(h, 16).ok()?;
        let max = (1u32 << (4 * h.len().clamp(1, 4))) - 1;
        Some(f64::from(v) / f64::from(max))
    });
    let (r, g, b) = (ch.next()??, ch.next()??, ch.next()??);
    let lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    Some(if lum > 0.5 { Shade::Light } else { Shade::Dark })
}

/// The theme in use.
#[must_use]
pub fn theme() -> &'static Theme {
    &installed().pair().0
}

/// The theme in use in full RGB (blends such as a gradient; pass the result through `fit`).
#[must_use]
pub fn base() -> &'static Theme {
    &installed().pair().1
}

/// A colour as the terminal can show it (RGB, the nearest of 256, or none).
#[must_use]
pub fn fit(c: Color) -> Color {
    color(paint(c).fit(caps().depth))
}

/// Blend two colours (t = 0 → a, 1 → b). Indexed colours do not blend: a is kept below the middle.
#[must_use]
pub fn mix(a: Color, b: Color, t: f64) -> Color {
    color(paint(a).mix(paint(b), t))
}

#[cfg(test)]
mod tests {
    use super::*;
    use am_tokens::NEUTRAL;

    #[test]
    fn colours_are_named_by_role() {
        let dark = Theme::resolve(&NEUTRAL, &Caps::text());
        for (name, c) in dark.palette.roles() {
            assert_eq!(dark.name_of(c), name);
        }
        assert_eq!(dark.name_of(Color::Rgb(1, 2, 3)), "mix");
        assert_eq!(dark.name_of(Color::Reset), "-");
        let t256 = Theme::resolve(&NEUTRAL, &Caps { depth: Depth::Ansi256, ..Caps::text() });
        assert_eq!(t256.accent, Color::Indexed(74));
        let mono = Theme::resolve(&NEUTRAL, &Caps { depth: Depth::Mono, ..Caps::text() });
        assert!(mono.mono && !mono.ground && mono.caption().add_modifier.contains(Modifier::DIM));
    }

    #[test]
    fn text_roles_and_glyphs_follow_the_depth_and_the_terminal() {
        let dark = Theme::resolve(&NEUTRAL, &Caps::text());
        assert_eq!(dark.style(dark.text.heading), dark.title(), "the heading role is the title style");
        assert_eq!(dark.style(dark.text.caption).fg, dark.caption().fg);
        let mono = Theme::resolve(&NEUTRAL, &Caps { depth: Depth::Mono, ..Caps::text() });
        assert_eq!(mono.style(mono.text.caption), mono.caption(), "in mono a caption is dim");
        let sixteen = Theme::resolve(&NEUTRAL, &Caps { depth: Depth::Ansi16, ..Caps::text() });
        assert!(
            matches!(sixteen.accent, Color::Indexed(0..=15))
                && matches!(sixteen.roles.text_primary, Color::Indexed(0..=15))
        );
        let ascii = Theme::resolve(&NEUTRAL, &Caps { unicode: false, ..Caps::text() });
        assert_eq!(dark.glyph(dark.glyphs.status_done), GLYPHS.status_done.unicode);
        assert_eq!(ascii.glyph(ascii.glyphs.status_done), GLYPHS.status_done.ascii);
    }

    #[test]
    fn a_colour_outside_the_palette_is_named_by_its_token_role() {
        let dark = Theme::resolve(&NEUTRAL, &Caps::text());
        let (name, colour) = dark
            .roles
            .roles()
            .find(|(_, c)| dark.palette.name_of(*c).is_none())
            .expect("a token role the palette does not hold");
        assert_eq!(dark.name_of(colour), name);
    }

    #[test]
    fn colours_round_trip_between_ratatui_and_tokens() {
        for p in [Paint::Terminal, Paint::Rgb(1, 2, 3), Paint::Indexed(141)] {
            assert_eq!(paint(color(p)), p);
        }
        assert_eq!(mix(color(Paint::hex(0x000000)), color(Paint::hex(0x64C832)), 0.5), Color::Rgb(50, 100, 25));
    }

    #[test]
    fn shade_from_osc11() {
        assert_eq!(shade_of_osc11("\x1b]11;rgb:1e1e/1e1e/2e2e\x07"), Some(Shade::Dark));
        assert_eq!(shade_of_osc11("\x1b]11;rgb:fafa/f8f8/f3f3\x1b\\"), Some(Shade::Light));
        assert_eq!(shade_of_osc11("garbage"), None);
    }
}
