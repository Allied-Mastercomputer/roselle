use crate::{Frame, Mascot, Mood, Paint, Size, SIZES};

const DARK: Paint = Paint::Rgb(0x50, 0x50, 0x58);
const LIGHT: Paint = Paint::Rgb(0x90, 0x90, 0x98);

/// A stand-in pack for snapshots of screens: every size's box filled with a two-colour checkerboard, the same in
/// every mood and at every tick, so redrawing a real pack never changes a screen snapshot.
#[derive(Debug, Clone, Copy, Default)]
pub struct Checker;

impl Mascot for Checker {
    fn name(&self) -> &'static str {
        "checker"
    }

    fn sizes(&self) -> &'static [Size] {
        &SIZES
    }

    fn frame(&self, size: Size, _mood: Mood, _tick: u64, _anim: bool) -> Frame {
        let (w, rows) = size.cells();
        Frame::new(
            (0..usize::from(rows) * 2)
                .map(|y| (0..usize::from(w)).map(|x| Some(if (x + y) % 2 == 0 { DARK } else { LIGHT })).collect())
                .collect(),
        )
    }

    fn palette(&self) -> &'static [Paint] {
        &[DARK, LIGHT]
    }
}
