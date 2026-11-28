use crate::Paint;

/// Declares [`Palette`] from one list of roles, so its fields, [`Palette::NAMES`], [`Palette::map`] and
/// [`Palette::roles`] cannot drift apart.
macro_rules! palette {
    ($($(#[doc = $doc:literal])+ $role:ident,)+) => {
        /// The colour roles of one look, in any colour type `C` (a frontend maps [`Paint`] into its own).
        #[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
        pub struct Palette<C = Paint> {
            $($(#[doc = $doc])+ pub $role: C,)+
        }

        impl<C: Copy> Palette<C> {
            /// Every role's name, in declaration order.
            pub const NAMES: &'static [&'static str] = &[$(stringify!($role)),+];

            /// The same roles in another colour type.
            #[must_use]
            pub fn map<D>(&self, mut f: impl FnMut(C) -> D) -> Palette<D> {
                Palette { $($role: f(self.$role),)+ }
            }

            /// Every role with its name, in declaration order.
            pub fn roles(&self) -> impl Iterator<Item = (&'static str, C)> {
                [$((stringify!($role), self.$role)),+].into_iter()
            }
        }
    };
}

palette! {
    /// Screen ground.
    bg0,
    /// Raised surface: side columns, cards, chrome rows.
    bg1,
    /// Selected row, focused input, popover.
    bg2,
    /// Active selection under the cursor.
    bg3,
    /// Hairlines and section rules.
    rule,
    /// Floating borders, map boxes at rest.
    rule_hi,
    /// Titles and body text.
    t1,
    /// Secondary text: labels, table cells, inactive tabs.
    t2,
    /// Captions, hints, units, placeholders.
    t3,
    /// Focus, the active tab, the brand word.
    accent,
    /// Shimmer crest, glow core.
    accent_hi,
    /// Waiting on the user.
    gold,
    /// Running, live, following.
    run,
    /// Done, passed.
    ok,
    /// Failed, refused.
    fail,
    /// Needs a look.
    warn,
    /// Local steps that call no model.
    info,
    /// Ground of an added line.
    diff_add,
    /// Ground of a removed line.
    diff_del,
    /// Text selected with the mouse.
    selection,
    /// The composer's border.
    input_border,
    /// Ground of a floating window.
    float_bg,
    /// Section headers inside a pane.
    section,
    /// Ground of the changed words inside an added line.
    diff_add_word,
    /// Ground of the changed words inside a removed line.
    diff_del_word,
    /// A gloss shown beside the original text, such as a machine translation.
    gloss,
    /// Gutter mark of a blocking finding.
    gutter_block,
    /// Gutter mark of a warning.
    gutter_warn,
    /// Gutter mark of stale text.
    gutter_stale,
    /// The wordmark's gradient, left end.
    logo_from,
    /// The wordmark's gradient, right end.
    logo_to,
    /// The light band that sweeps across the animated wordmark.
    logo_sheen,
}

impl<C: Copy + PartialEq> Palette<C> {
    /// The first role, in declaration order, that holds `colour`.
    #[must_use]
    pub fn name_of(&self, colour: C) -> Option<&'static str> {
        self.roles().find(|(_, c)| *c == colour).map(|(name, _)| name)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::NEUTRAL;

    #[test]
    fn names_follow_the_fields_and_map_keeps_each_role() {
        let dark = NEUTRAL.dark;
        assert_eq!(Palette::<Paint>::NAMES.len(), dark.roles().count());
        assert_eq!(dark.roles().next(), Some(("bg0", dark.bg0)));
        let tagged = dark.map(|c| (c, 1u8));
        assert_eq!(tagged.accent, (dark.accent, 1));
        assert_eq!(dark.name_of(dark.fail), Some("fail"));
        assert_eq!(dark.name_of(Paint::Rgb(1, 2, 3)), None);
    }
}
