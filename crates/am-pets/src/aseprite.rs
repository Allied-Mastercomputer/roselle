//! Aseprite files as a letter pack's files (feature `aseprite`), the way `tools/aseprite/export-pack.lua` writes
//! them, so a pack folder can hold the `.aseprite` files the author draws and no export step. Each file is one size
//! (its canvas is the size's box); each tag named after a mood gives that mood's poses, frame `k` of tag `idle` being
//! the pose `idle-k`, held for its duration in ticks of 250 ms; other tags give poses for the pack file to use. Every
//! colour gets a palette letter, shared by the files in the order given: a colour a seed palette (the pack file's)
//! names keeps that letter, so the pack file's motions find their letters; another colour takes the next free one.

use std::collections::BTreeMap;
use std::fmt::Write as _;

use aseprite_loader::loader::{AsepriteFile, LayerSelection};

use crate::letters::{PackError, EXPORT};
use crate::{MOODS, SIZES};

/// The letters a palette hands out, in order.
const LETTERS: &str = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

/// One animation tick, in milliseconds.
const TICK_MS: u32 = 250;

/// The sprite files and the export file (`export.toml`: the palette and the moods) of `sprites`, each
/// `(file name, bytes)` of an Aseprite file.
///
/// # Errors
/// A file does not load, its canvas is no size's box, it has no tags, or it has more colours than letters.
pub fn files(sprites: &[(&str, &[u8])]) -> Result<Vec<(String, String)>, PackError> {
    files_seeded(sprites, &[])
}

/// As [`files`], the letters of `seed` (`(letter, rgb)`, the first letter of a colour winning) kept for the
/// colours it names.
///
/// # Errors
/// As [`files`].
pub fn files_seeded(sprites: &[(&str, &[u8])], seed: &[(char, [u8; 3])]) -> Result<Vec<(String, String)>, PackError> {
    let mut palette: Vec<(char, [u8; 3])> = Vec::new();
    let mut taken: Vec<char> = seed.iter().map(|(l, _)| *l).collect();
    let mut moods: BTreeMap<&'static str, String> = BTreeMap::new();
    let mut out = Vec::new();
    for (name, bytes) in sprites {
        let bad = |why: String| PackError::Aseprite((*name).to_string(), why);
        let file = AsepriteFile::load(bytes).map_err(|e| bad(e.to_string()))?;
        let (w, h) = file.size();
        let size = SIZES
            .iter()
            .find(|s| {
                let (cw, rows) = s.cells();
                cw == w && rows * 2 == h
            })
            .ok_or_else(|| bad(format!("the canvas {w}x{h} is no size's box")))?;
        if file.tags().is_empty() {
            return Err(bad("no tags: tag the frames idle, working, waiting, failed".into()));
        }
        let mut rgba = vec![0u8; usize::from(w) * usize::from(h) * 4];
        for tag in file.tags() {
            let mut held = Vec::new();
            for (k, n) in tag.range.clone().enumerate() {
                let pose = format!("{}-{}", tag.name, k + 1);
                let frame = file
                    .frames()
                    .get(usize::from(n))
                    .ok_or_else(|| bad(format!("tag {} past the frames", tag.name)))?;
                let ticks = ((u32::from(frame.duration) + TICK_MS / 2) / TICK_MS).max(1);
                held.push(format!("\"{pose}:{ticks}\""));
                rgba.fill(0);
                file.render_frame(usize::from(n), &mut rgba, &LayerSelection::Visible)
                    .map_err(|e| bad(e.to_string()))?;
                let mut text = format!("# {name}, pose {pose}, frame {}: read from the Aseprite file.\n", n + 1);
                for row in rgba.chunks(usize::from(w) * 4) {
                    for px in row.chunks(4) {
                        let letter = if px[3] < 128 {
                            '.'
                        } else {
                            letter_for(&mut palette, &mut taken, seed, [px[0], px[1], px[2]])
                                .ok_or_else(|| bad("more colours than letters".into()))?
                        };
                        text.push(letter);
                    }
                    text.push('\n');
                }
                out.push((format!("{}_{pose}.txt", size.name()), text));
            }
            if let Some(mood) = MOODS.iter().find(|m| m.name() == tag.name) {
                moods.insert(mood.name(), format!("[{}]", held.join(", ")));
            }
        }
    }
    let mut export = String::from("# Read from the Aseprite files; pack.toml overrides any key here.\n\n[palette]\n");
    for (letter, [r, g, b]) in &palette {
        let _ = writeln!(export, "{letter} = \"#{r:02x}{g:02x}{b:02x}\"");
    }
    export.push_str("\n[moods]\n");
    for mood in MOODS {
        if let Some(list) = moods.get(mood.name()) {
            let _ = writeln!(export, "{} = {list}", mood.name());
        }
    }
    out.push((EXPORT.to_string(), export));
    Ok(out)
}

/// The letter of `rgb`: the one it already has, else the seed's, else the next letter nobody holds.
fn letter_for(
    palette: &mut Vec<(char, [u8; 3])>,
    taken: &mut Vec<char>,
    seed: &[(char, [u8; 3])],
    rgb: [u8; 3],
) -> Option<char> {
    if let Some((l, _)) = palette.iter().find(|(_, c)| *c == rgb) {
        return Some(*l);
    }
    let l = if let Some((l, _)) = seed.iter().find(|(_, c)| *c == rgb) {
        *l
    } else {
        let l = LETTERS.chars().find(|l| !taken.contains(l))?;
        taken.push(l);
        l
    };
    palette.push((l, rgb));
    Some(l)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_file_that_is_no_aseprite_says_so() {
        let err = files(&[("x.aseprite", b"not a sprite")]).unwrap_err();
        assert!(err.to_string().starts_with("x.aseprite: "), "{err}");
    }
}
