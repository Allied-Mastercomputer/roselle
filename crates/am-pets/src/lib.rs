//! Pets as a port. A [`Mascot`] pack draws a [`Frame`] of pixels for a [`Size`], a [`Mood`] and an
//! animation tick; [`Frame::half_blocks`] pairs its pixel rows into terminal cells. Frames hold token colours
//! ([`Paint`]), so the crate names no rendering library and any frontend can draw any pack.
//!
//! Every pack draws a size in the same box ([`Size::cells`]), so a layout never depends on the pack in use. Packs live
//! in their own crates and an app offers the ones it wants through [`Packs`]; the [`Checker`] stands in when it offers
//! none, and in screen snapshots. A [`LetterPack`] is a pack drawn from data: sprite files of palette letters and a
//! pack file naming the palette, the poses of each mood and the letters each motion moves.

#[cfg(feature = "aseprite")]
pub mod aseprite;
#[cfg(feature = "aseprite")]
pub mod bundled;
mod checker;
mod frame;
pub mod letters;

pub use am_tokens::Paint;
pub use checker::Checker;
pub use frame::{Frame, HalfBlock};
pub use letters::{LetterPack, PackError};

/// The size slots a screen asks for, largest first.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub enum Size {
    Big,
    Medium,
    Small,
    Tiny,
    /// The header mark.
    Mini,
    /// The header mark of a very narrow terminal.
    Glyph,
}

/// Every size, largest first.
pub const SIZES: [Size; 6] = [Size::Big, Size::Medium, Size::Small, Size::Tiny, Size::Mini, Size::Glyph];

/// The sizes a panel uses (mini and glyph are header marks).
pub const PANEL_SIZES: [Size; 4] = [Size::Big, Size::Medium, Size::Small, Size::Tiny];

impl Size {
    /// The size's name in sprite file names and snapshots.
    #[must_use]
    pub fn name(self) -> &'static str {
        match self {
            Size::Big => "big",
            Size::Medium => "medium",
            Size::Small => "small",
            Size::Tiny => "tiny",
            Size::Mini => "mini",
            Size::Glyph => "glyph",
        }
    }

    /// The box every pack draws this size in: (columns, terminal rows), two pixel rows per terminal row.
    #[must_use]
    pub fn cells(self) -> (u16, u16) {
        match self {
            Size::Big => (48, 17),
            Size::Medium => (34, 12),
            Size::Small => (24, 9),
            Size::Tiny => (16, 6),
            Size::Mini => (12, 2),
            Size::Glyph => (6, 1),
        }
    }
}

/// What the mascot shows.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Mood {
    Idle,
    Working,
    /// Waiting on the user.
    Waiting,
    Failed,
}

/// Every mood.
pub const MOODS: [Mood; 4] = [Mood::Idle, Mood::Working, Mood::Waiting, Mood::Failed];

impl Mood {
    /// The mood's name in snapshots.
    #[must_use]
    pub fn name(self) -> &'static str {
        match self {
            Mood::Idle => "idle",
            Mood::Working => "working",
            Mood::Waiting => "waiting",
            Mood::Failed => "failed",
        }
    }
}

/// A mascot pack.
pub trait Mascot: Sync {
    /// The name a user selects the pack by.
    fn name(&self) -> &'static str;

    /// The sizes the pack draws, largest first.
    fn sizes(&self) -> &'static [Size];

    /// The pixels of `size` in `mood` at animation `tick` (about 250 ms each); `anim` false draws the still
    /// picture of the mood. The frame fills exactly the size's box.
    fn frame(&self, size: Size, mood: Mood, tick: u64, anim: bool) -> Frame;

    /// Every colour the pack draws with.
    fn palette(&self) -> &'static [Paint];
}

/// The packs an app offers, in the order a picker lists them; the first is the default, and the [`Checker`] when
/// there is none.
#[derive(Clone, Default)]
pub struct Packs {
    list: Vec<&'static dyn Mascot>,
}

impl std::fmt::Debug for Packs {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_list().entries(self.list.iter().map(|p| p.name())).finish()
    }
}

impl Packs {
    /// Offer `pack` after the ones already offered; a pack of the same name is replaced in place.
    #[must_use]
    pub fn with(mut self, pack: &'static dyn Mascot) -> Self {
        if let Some(slot) = self.list.iter_mut().find(|p| p.name() == pack.name()) {
            *slot = pack;
        } else {
            self.list.push(pack);
        }
        self
    }

    /// Every pack on offer, the default first; none when the app offers none.
    pub fn iter(&self) -> impl Iterator<Item = &'static dyn Mascot> + '_ {
        self.list.iter().copied()
    }

    /// The pack at `index` in [`Packs::iter`], else the default.
    #[must_use]
    pub fn get(&self, index: usize) -> &'static dyn Mascot {
        self.list.get(index).or(self.list.first()).copied().unwrap_or(&Checker)
    }

    /// Where the pack called `name` is in [`Packs::iter`].
    #[must_use]
    pub fn position(&self, name: &str) -> Option<usize> {
        self.list.iter().position(|p| p.name() == name)
    }
}

/// The largest of `sizes` (largest first) that `mascot` draws and that fits whole in `width` x `height` cells.
#[must_use]
pub fn fit(mascot: &dyn Mascot, sizes: &[Size], width: u16, height: u16) -> Option<Size> {
    sizes.iter().copied().find(|s| {
        let (w, h) = s.cells();
        mascot.sizes().contains(s) && w <= width && h <= height
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[derive(Debug)]
    struct Square;

    impl Mascot for Square {
        fn name(&self) -> &'static str {
            "square"
        }

        fn sizes(&self) -> &'static [Size] {
            &[Size::Small, Size::Mini]
        }

        fn frame(&self, size: Size, mood: Mood, tick: u64, anim: bool) -> Frame {
            Checker.frame(size, mood, tick, anim)
        }

        fn palette(&self) -> &'static [Paint] {
            Checker.palette()
        }
    }

    #[test]
    fn fit_picks_the_largest_whole_size_the_pack_draws() {
        assert_eq!(fit(&Checker, &SIZES, 200, 60), Some(Size::Big));
        assert_eq!(fit(&Checker, &SIZES, 47, 60), Some(Size::Medium));
        assert_eq!(fit(&Checker, &SIZES, 200, 16), Some(Size::Medium));
        assert_eq!(fit(&Checker, &SIZES, 30, 9), Some(Size::Small));
        assert_eq!(fit(&Checker, &PANEL_SIZES, 20, 8), Some(Size::Tiny));
        assert_eq!(fit(&Checker, &PANEL_SIZES, 15, 8), None);
        assert_eq!(fit(&Checker, &SIZES, 15, 8), Some(Size::Mini));
        assert_eq!(fit(&Checker, &SIZES, 6, 1), Some(Size::Glyph));
        assert_eq!(fit(&Checker, &SIZES, 5, 1), None);
        assert_eq!(fit(&Square, &SIZES, 200, 60), Some(Size::Small));
        assert_eq!(fit(&Square, &PANEL_SIZES, 20, 8), None);
    }

    #[test]
    fn packs_are_offered_in_order_and_the_checker_stands_in_for_none() {
        assert_eq!(Packs::default().get(0).name(), "checker");
        assert_eq!(Packs::default().iter().count(), 0, "the checker is for tests, not a choice");
        let packs = Packs::default().with(&Square).with(&Checker).with(&Square);
        assert_eq!(packs.iter().map(Mascot::name).collect::<Vec<_>>(), ["square", "checker"]);
        assert_eq!(packs.position("checker"), Some(1));
        assert_eq!(packs.get(7).name(), "square");
    }

    #[test]
    fn the_checker_fills_every_box() {
        for &size in Checker.sizes() {
            let (w, rows) = size.cells();
            for mood in MOODS {
                let f = Checker.frame(size, mood, 0, false);
                assert_eq!((f.width(), f.height()), (usize::from(w), usize::from(rows) * 2), "{size:?}");
                assert!(f.pixels().flatten().all(|c| Checker.palette().contains(&c)), "{size:?} {mood:?}");
            }
        }
    }
}
