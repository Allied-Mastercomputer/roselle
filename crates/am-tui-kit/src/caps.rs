//! What the terminal can do, decided once at start: colour depth, light or dark, the painted ground, motion and the
//! picture tier. The user's choices win over guesses: the app's config and the environment variables it names
//! ([`Prefs`]), then the environment (`COLORFGBG`, `TERM`, `TMUX`), then one terminal query (OSC 11 for the
//! background, the kitty graphics query), each answer awaited at most 100 ms, behind a DA1 sentinel so a terminal that
//! ignores a query costs nothing.

use crate::theme::{env_depth, env_shade, env_unicode, shade_of_osc11, Caps, Graphics, Shade, Themes};
use am_pets::Packs;
use std::io::Write as _;
use std::time::{Duration, Instant};

/// The environment variables an app lets the user override its choices with, each None when it names none.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Vars {
    /// `light` or `dark`.
    pub shade: Option<&'static str>,
    /// `kitty`, `text` or `off`; wins over [`Prefs::graphics`].
    pub graphics: Option<&'static str>,
    /// `0`, `false` or `off` turns motion off.
    pub motion: Option<&'static str>,
}

/// The user's choices, each None when left out.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Prefs {
    /// The theme by name.
    pub theme: Option<String>,
    /// The pet pack by name.
    pub mascot: Option<String>,
    /// `auto`, `dark` or `light`.
    pub shade: Option<String>,
    /// `paint` paints the theme's ground; otherwise the terminal's own shows.
    pub background: Option<String>,
    /// `kitty`, `text` or `off`.
    pub graphics: Option<String>,
    pub motion: Option<bool>,
    /// `false` leaves the mouse to the terminal (no capture).
    pub mouse: Option<bool>,
    pub vars: Vars,
}

/// Mouse capture: on unless `mouse = false`.
#[must_use]
pub fn mouse(prefs: &Prefs) -> bool {
    prefs.mouse != Some(false)
}

/// Motion: off with `no_anim`, `motion = false`, the app's motion variable or a reduce-motion variable.
#[must_use]
pub fn motion(prefs: &Prefs, no_anim: bool) -> bool {
    let env_off = |k: &str| std::env::var(k).is_ok_and(|v| matches!(v.as_str(), "0" | "false" | "off"));
    let env_on = |k: &str| std::env::var(k).is_ok_and(|v| matches!(v.as_str(), "1" | "true" | "on"));
    !(no_anim || prefs.motion == Some(false) || prefs.vars.motion.is_some_and(env_off) || env_on("REDUCE_MOTION"))
}

/// The picture tier the environment allows before any query: the app's graphics variable, then `graphics`, win;
/// inside tmux or screen, text (passthrough is opt-in); else kitty when the terminal names itself kitty, Ghostty or
/// `WezTerm` (`None`: ask the terminal).
#[must_use]
pub fn graphics_hint(prefs: &Prefs) -> Option<Graphics> {
    let var = |k: &str| std::env::var(k).ok().filter(|v| !v.is_empty());
    let forced = prefs.vars.graphics.and_then(var).or_else(|| prefs.graphics.clone());
    match forced.as_deref() {
        Some("kitty") => return Some(Graphics::Kitty),
        Some("text" | "off") => return Some(Graphics::Text),
        _ => {}
    }
    if var("TMUX").is_some() || var("STY").is_some() {
        return Some(Graphics::Text);
    }
    let term = var("TERM").unwrap_or_default();
    let program = var("TERM_PROGRAM").unwrap_or_default().to_ascii_lowercase();
    let named = term == "xterm-kitty"
        || term.contains("ghostty")
        || var("KITTY_WINDOW_ID").is_some()
        || matches!(program.as_str(), "ghostty" | "wezterm");
    if named {
        None
    } else {
        Some(Graphics::Text)
    }
}

/// The capabilities from the choices and the environment alone, with no terminal query (printed frames, tests).
#[must_use]
pub fn quiet(prefs: &Prefs) -> Caps {
    let shade = match prefs.shade.as_deref() {
        Some("light") => Some(Shade::Light),
        Some("dark") => Some(Shade::Dark),
        _ => env_shade(prefs.vars.shade),
    };
    Caps {
        depth: env_depth(),
        shade: shade.unwrap_or(Shade::Dark),
        graphics: Graphics::Text,
        ground: prefs.background.as_deref() == Some("paint"),
        cell_px: None,
        unicode: env_unicode(),
    }
}

/// The full probe, in raw mode before the first frame: `quiet`, then (when still open) the terminal's background
/// by OSC 11 and the kitty graphics answer with the cell size. At most ~200 ms on a terminal that answers nothing
/// but DA1; nothing is asked when stdin is not a terminal.
#[must_use]
pub fn probe(prefs: &Prefs) -> Caps {
    let mut caps = quiet(prefs);
    let ask_shade = prefs.shade.as_deref().is_none_or(|t| t == "auto") && env_shade(prefs.vars.shade).is_none();
    let hint = graphics_hint(prefs);
    if !crate::term::stdin_is_tty() {
        return caps;
    }
    if ask_shade {
        if let Some(s) = query("\x1b]11;?\x1b\\", "\x1b]11;").and_then(|r| shade_of_osc11(&r)) {
            caps.shade = s;
        }
    }
    // the picture tier: only a terminal that answers the kitty query (with its cell size) gets it
    caps.graphics = Graphics::Text;
    if hint != Some(Graphics::Text) {
        if let Ok(picker) = ratatui_image::picker::Picker::from_query_stdio() {
            if picker.protocol_type() == ratatui_image::picker::ProtocolType::Kitty {
                let fs = picker.font_size();
                caps.graphics = Graphics::Kitty;
                caps.cell_px = Some((fs.width, fs.height));
            }
        }
    }
    caps
}

/// Fix the look for this process: the capabilities, the themes and packs on offer, then the ones `prefs` names.
/// Returns the warning to show for a name that is unknown (the default stays).
#[must_use]
pub fn fix_look(caps: Caps, prefs: &Prefs, themes: Themes, packs: Packs) -> Option<String> {
    crate::theme::install(caps, themes);
    crate::mascot::install(packs);
    let mut unknown = Vec::new();
    if let Some(name) = prefs.theme.as_deref().filter(|n| !crate::theme::select(n)) {
        let known: Vec<&str> = crate::theme::themes().iter().map(|t| t.name).collect();
        unknown.push(format!("theme {name:?} (known: {})", known.join(", ")));
    }
    if let Some(name) = prefs.mascot.as_deref().filter(|n| !crate::mascot::select(n)) {
        let known: Vec<&str> = crate::mascot::packs().iter().map(am_pets::Mascot::name).collect();
        unknown.push(format!("mascot {name:?} (known: {})", known.join(", ")));
    }
    (!unknown.is_empty()).then(|| format!("Unknown {}; using the default.", unknown.join(" and ")))
}

/// Send `ask` followed by DA1 and collect the reply up to DA1's answer (or 100 ms); the part from `want` on, when
/// the terminal sent it.
#[must_use]
pub fn query(ask: &str, want: &str) -> Option<String> {
    let mut out = std::io::stdout();
    out.write_all(ask.as_bytes()).ok()?;
    out.write_all(b"\x1b[c").ok()?;
    out.flush().ok()?;
    let reply = crate::term::read_reply(Duration::from_millis(100), Instant::now(), |buf| {
        // DA1's answer: ESC [ ? … c
        let s = String::from_utf8_lossy(buf);
        s.rfind("\x1b[?").is_some_and(|i| s[i..].contains('c'))
    });
    let s = String::from_utf8_lossy(&reply).into_owned();
    s.find(want).map(|i| s[i..].to_string())
}

/// The probe result in one line: "graphics: kitty 9×19 px cells · theme dark · truecolor".
#[must_use]
pub fn describe(caps: &Caps) -> String {
    let g = match (caps.graphics, caps.cell_px) {
        (Graphics::Kitty, Some((w, h))) => format!("kitty {w}×{h} px cells"),
        (Graphics::Kitty, None) => "kitty".into(),
        (Graphics::Text, _) => "text (box drawing)".into(),
    };
    let depth = match caps.depth {
        crate::theme::Depth::True => "truecolor",
        crate::theme::Depth::Ansi256 => "256 colours",
        crate::theme::Depth::Ansi16 => "16 colours",
        crate::theme::Depth::Mono => "no colour",
    };
    let shade = if caps.shade == Shade::Light { "light" } else { "dark" };
    format!("graphics: {g} · theme {shade} · {depth}")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_config_wins_over_the_environment() {
        let p = Prefs { shade: Some("light".into()), ..Prefs::default() };
        let c = quiet(&p);
        assert_eq!(c.shade, Shade::Light);
        assert!(!c.ground);
        assert!(!motion(&Prefs { motion: Some(false), ..Prefs::default() }, false));
        assert!(!motion(&Prefs::default(), true));
        assert_eq!(graphics_hint(&Prefs { graphics: Some("text".into()), ..Prefs::default() }), Some(Graphics::Text));
    }
}
