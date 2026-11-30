//! The pet in use and how a terminal draws it: the packs the app offers and the one the user selects (the checker when
//! the app offers none), its frames as ratatui lines, and where each one was drawn in the last frame (tests check that
//! each is whole).

use crate::theme::sprite_colour;
use am_pets::{Frame, HalfBlock};
use ratatui::layout::Rect;
use ratatui::style::{Color, Style};
use ratatui::text::{Line, Span};
use std::cell::RefCell;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::OnceLock;

pub use am_pets::{Checker, Mascot, Mood, Packs, Size, MOODS, PANEL_SIZES, SIZES};

struct Installed {
    packs: Packs,
    current: AtomicUsize,
}

static INSTALLED: OnceLock<Installed> = OnceLock::new();

/// Fix the packs on offer for this process (the first call wins): the app's `packs`, the first in use, then the
/// pets `am-pets` brings (one the app names the same is the app's).
pub fn install(packs: Packs) {
    let _ = INSTALLED.set(Installed { packs: with_bundled(packs), current: AtomicUsize::new(0) });
}

fn installed() -> &'static Installed {
    INSTALLED.get_or_init(|| Installed { packs: with_bundled(Packs::default()), current: AtomicUsize::new(0) })
}

/// `packs`, then the pets `am-pets` brings that `packs` does not name.
#[must_use]
pub fn with_bundled(packs: Packs) -> Packs {
    am_pets::bundled::pets().fold(
        packs,
        |packs, pet| {
            if packs.position(pet.name()).is_some() {
                packs
            } else {
                packs.with(pet)
            }
        },
    )
}

/// Use the pack called `name` from the next frame on; an unknown name is refused and changes nothing.
#[must_use]
pub fn select(name: &str) -> bool {
    let i = installed();
    i.packs.position(name).inspect(|&at| i.current.store(at, Ordering::Relaxed)).is_some()
}

/// The packs on offer.
#[must_use]
pub fn packs() -> &'static Packs {
    &installed().packs
}

/// The pack in use.
#[must_use]
pub fn in_use() -> &'static dyn Mascot {
    let i = installed();
    i.packs.get(i.current.load(Ordering::Relaxed))
}

/// The largest of `sizes` (largest first) that the pack in use draws whole in `width` x `height` cells.
#[must_use]
pub fn fit(sizes: &[Size], width: u16, height: u16) -> Option<Size> {
    am_pets::fit(in_use(), sizes, width, height)
}

/// The pack in use at `size` in `mood`, as half-block lines exactly the size's box.
#[must_use]
pub fn frame_lines(size: Size, mood: Mood, tick: u64, anim: bool) -> Vec<Line<'static>> {
    lines(&in_use().frame(size, mood, tick, anim))
}

/// A frame as half-block lines.
#[must_use]
pub fn lines(frame: &Frame) -> Vec<Line<'static>> {
    frame
        .half_blocks()
        .into_iter()
        .map(|row| {
            let spans: Vec<Span<'static>> = row
                .into_iter()
                .map(|cell| {
                    let glyph = cell.glyph().to_string();
                    match cell {
                        HalfBlock::Empty => Span::raw(glyph),
                        HalfBlock::Upper(c) | HalfBlock::Lower(c) | HalfBlock::Full(c) => {
                            Span::styled(glyph, Style::default().fg(sprite_colour(c)))
                        }
                        HalfBlock::Split { top, bottom } => {
                            Span::styled(glyph, Style::default().fg(sprite_colour(top)).bg(sprite_colour(bottom)))
                        }
                    }
                })
                .collect();
            Line::from(spans)
        })
        .collect()
}

/// Whether `c` is one of the colours of the pack in use (style snapshots name it "sprite").
#[must_use]
pub fn is_sprite(c: Color) -> bool {
    in_use().palette().iter().any(|p| sprite_colour(*p) == c)
}

thread_local! {
    static PLACED: RefCell<Vec<(Size, Rect)>> = const { RefCell::new(Vec::new()) };
}

/// Forget the mascots of the last frame (`ui::draw` calls it first).
pub fn clear_placed() {
    PLACED.with(|p| p.borrow_mut().clear());
}

/// Note a mascot drawn at `rect` (always exactly its size's box).
pub fn note_placed(size: Size, rect: Rect) {
    PLACED.with(|p| p.borrow_mut().push((size, rect)));
}

/// The mascots drawn in this thread's last frame, with where.
#[must_use]
pub fn placed() -> Vec<(Size, Rect)> {
    PLACED.with(|p| p.borrow().clone())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_crates_pets_follow_the_apps_and_never_twice() {
        let app = Packs::default().with(&Checker);
        let names = |p: &Packs| p.iter().map(Mascot::name).collect::<Vec<_>>();
        let offered = with_bundled(app);
        assert_eq!(offered.iter().next().map(Mascot::name), Some(Checker.name()), "the app's first stays the default");
        assert!(names(&offered).contains(&"new-cat"), "{:?}", names(&offered));
        assert_eq!(names(&with_bundled(offered.clone())), names(&offered), "a pet already offered is not added again");
    }
}
