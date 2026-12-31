//! The design tokens in the types of GPUI. Every field has the name of its token, and nothing here has a value of its
//! own.

use std::sync::Arc;

use am_tokens::window::{
    BORDER_WIDTH, BorderWidth, COMFORTABLE, Density, Elevation, OPACITY, Opacity, RADIUS, Radius, Rgba, SIZE, Shadow,
    Size, TEXT_STYLES, THEMES, TextStyle, TextStyles, WindowTheme,
};
use am_tokens::{Roles, Shade};
use gpui_kit::component::Theme;
use gpui_kit::{App, BoxShadow, Font, FontFallbacks, FontWeight, Global, Hsla, Pixels, Styled, font, point, px, rgba};

/// One theme on one ground, at one density.
#[derive(Debug, Clone)]
pub struct Look {
    pub shade: Shade,
    pub color: Roles<Hsla>,
    pub elevation: Elevation,
    pub density: Density<Pixels>,
    pub radius: Radius<Pixels>,
    pub border: BorderWidth<Pixels>,
    pub part: Size<Pixels>,
    pub opacity: Opacity,
    pub text: TextStyles,
    /// The windows have a `TitleBar` of ours inside, which toasts keep clear of.
    pub own_title_bar: bool,
}

struct Current(Arc<Look>);

impl Global for Current {}

impl Default for Look {
    fn default() -> Self {
        Self::new(THEMES[0], Shade::Dark, &COMFORTABLE)
    }
}

impl Look {
    /// `theme` on a ground of `shade`, with the sizes of `density`.
    pub fn new(theme: &WindowTheme, shade: Shade, density: &Density) -> Self {
        let on = theme.on(shade);
        Self {
            shade,
            color: on.colors.map(color),
            elevation: on.elevation,
            density: density.map(px),
            radius: RADIUS.map(px),
            border: BORDER_WIDTH.map(px),
            part: SIZE.map(px),
            opacity: OPACITY,
            text: TEXT_STYLES,
            own_title_bar: true,
        }
    }

    /// The system draws the title bar outside of what is ours, so the windows have no `TitleBar`.
    #[must_use]
    pub fn with_system_title_bar(mut self) -> Self {
        self.own_title_bar = false;
        self
    }

    /// The look in use.
    pub fn of(cx: &App) -> Arc<Self> {
        cx.global::<Current>().0.clone()
    }

    /// Changes the look of every window, and hands its colours to the library's text field. The library paints no ground
    /// of its own: a window has the one of its `WindowFrame`, and a floating one is clear.
    pub fn set(look: Self, cx: &mut App) {
        let c = &look.color;
        let (text, muted, caret, selection) =
            (c.text_primary, c.text_tertiary, c.text_primary, c.accent_default.opacity(look.opacity.halo));
        let theme = Theme::global_mut(cx);
        theme.foreground = text;
        theme.muted_foreground = muted;
        theme.caret = caret;
        theme.selection = selection;
        // A toast keeps clear of the title bar and of the bar of controls at the lower edge.
        let (d, part) = (&look.density, &look.part);
        let bar = d.control_height + d.inset_wide + d.inset_wide;
        theme.notification.width = part.toast_width;
        let margins = &mut theme.notification.margins;
        margins.top = if look.own_title_bar { part.shell_header + d.stack_gap } else { d.panel_padding };
        margins.right = d.panel_padding;
        margins.bottom = bar + d.stack_gap;
        margins.left = d.panel_padding;
        theme.background = gpui_kit::transparent_black();
        theme.tokens.background = gpui_kit::transparent_black().into();
        cx.set_global(Current(Arc::new(look)));
        cx.refresh_windows();
    }
}

fn color(c: Rgba) -> Hsla {
    rgba(c.to_hex()).into()
}

/// A shadow token as GPUI draws it: GPUI paints the first layer lowest, CSS the last.
pub fn shadows(layers: &[Shadow]) -> Vec<BoxShadow> {
    layers
        .iter()
        .rev()
        .map(|s| BoxShadow {
            color: color(s.color),
            offset: point(px(s.x), px(s.y)),
            blur_radius: px(s.blur),
            spread_radius: px(s.spread),
            inset: false,
        })
        .collect()
}

/// A text style as one call.
pub trait Styling: Styled + Sized {
    /// Sets text the way `style` says; GPUI has no letter spacing, so that part stays out.
    fn text(self, style: &TextStyle) -> Self {
        let (first, rest) = style.families.split_first().map_or(("", &[][..]), |(first, rest)| (*first, rest));
        let family = Font {
            weight: FontWeight(f32::from(style.weight)),
            fallbacks: Some(FontFallbacks::from_fonts(rest.iter().map(|f| (*f).to_owned()).collect())),
            ..font(first)
        };
        self.font(family).text_size(px(style.size)).line_height(px(style.line_height))
    }
}

impl<T: Styled> Styling for T {}
