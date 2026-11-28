use crate::Paint;

/// One picture of a mascot: rows of pixels, each a colour or transparent.
#[derive(Debug, Clone, PartialEq, Eq, Default)]
pub struct Frame {
    width: usize,
    rows: Vec<Vec<Option<Paint>>>,
}

/// One terminal cell holding two vertically stacked pixels.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum HalfBlock {
    /// Both pixels transparent.
    Empty,
    /// Only the upper pixel: `▀` in its colour.
    Upper(Paint),
    /// Only the lower pixel: `▄` in its colour.
    Lower(Paint),
    /// Both pixels in one colour: `█`.
    Full(Paint),
    /// Two colours: `▀` in the upper one over a ground of the lower one.
    Split { top: Paint, bottom: Paint },
}

impl HalfBlock {
    /// The cell's glyph.
    #[must_use]
    pub fn glyph(self) -> char {
        match self {
            HalfBlock::Empty => ' ',
            HalfBlock::Upper(_) | HalfBlock::Split { .. } => '▀',
            HalfBlock::Lower(_) => '▄',
            HalfBlock::Full(_) => '█',
        }
    }
}

impl Frame {
    /// A frame from rows of pixels; its width is the longest row's, shorter rows are transparent past their end.
    #[must_use]
    pub fn new(rows: Vec<Vec<Option<Paint>>>) -> Frame {
        Frame { width: rows.iter().map(Vec::len).max().unwrap_or(0), rows }
    }

    /// A frame from rows of palette letters, coloured by `colour` (`None`: transparent).
    #[must_use]
    pub fn from_letters(rows: &[Vec<char>], colour: impl Fn(char) -> Option<Paint>) -> Frame {
        Frame::new(rows.iter().map(|r| r.iter().map(|c| colour(*c)).collect()).collect())
    }

    /// The width in pixels (one pixel per terminal column).
    #[must_use]
    pub fn width(&self) -> usize {
        self.width
    }

    /// The height in pixels (two pixels per terminal row).
    #[must_use]
    pub fn height(&self) -> usize {
        self.rows.len()
    }

    /// The pixel at (`x`, `y`); outside the frame, transparent.
    #[must_use]
    pub fn pixel(&self, x: usize, y: usize) -> Option<Paint> {
        self.rows.get(y).and_then(|r| r.get(x)).copied().flatten()
    }

    /// Every pixel, row by row (`None`: transparent).
    pub fn pixels(&self) -> impl Iterator<Item = Option<Paint>> + '_ {
        self.rows.iter().flatten().copied()
    }

    /// The terminal rows: row `r` holds pixel rows `2r` (upper half) and `2r + 1` (lower half).
    #[must_use]
    pub fn half_blocks(&self) -> Vec<Vec<HalfBlock>> {
        (0..self.rows.len())
            .step_by(2)
            .map(|y| {
                (0..self.width)
                    .map(|x| match (self.pixel(x, y), self.pixel(x, y + 1)) {
                        (None, None) => HalfBlock::Empty,
                        (Some(t), None) => HalfBlock::Upper(t),
                        (None, Some(b)) => HalfBlock::Lower(b),
                        (Some(t), Some(b)) if t == b => HalfBlock::Full(t),
                        (Some(top), Some(bottom)) => HalfBlock::Split { top, bottom },
                    })
                    .collect()
            })
            .collect()
    }

    /// The glyphs of [`Frame::half_blocks`], one line per terminal row (snapshots).
    #[must_use]
    pub fn text(&self) -> String {
        self.half_blocks().iter().map(|r| r.iter().map(|c| c.glyph()).collect::<String>() + "\n").collect()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pixel_pairs_become_half_blocks() {
        let (a, b) = (Paint::Indexed(1), Paint::Indexed(2));
        let f =
            Frame::new(vec![vec![None, Some(a), None, Some(a), Some(a)], vec![None, None, Some(b), Some(b), Some(a)]]);
        assert_eq!(
            f.half_blocks(),
            vec![vec![
                HalfBlock::Empty,
                HalfBlock::Upper(a),
                HalfBlock::Lower(b),
                HalfBlock::Split { top: a, bottom: b },
                HalfBlock::Full(a),
            ]]
        );
        assert_eq!(f.text(), " ▀▄▀█\n");
    }

    #[test]
    fn an_odd_last_row_has_a_transparent_lower_half() {
        let a = Paint::Indexed(1);
        let f = Frame::new(vec![vec![Some(a)], vec![Some(a)], vec![Some(a)]]);
        assert_eq!(f.text(), "█\n▀\n");
        assert_eq!(f.pixel(4, 4), None);
    }
}
