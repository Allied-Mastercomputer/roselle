//! A pack exported from Aseprite by `tools/aseprite/export-pack.lua` (the files under `tests/export/`, written by a
//! real run) loads as a letter pack: the export's palette and held poses, the pack file's own moods.

#![allow(clippy::unwrap_used, reason = "a test")]

use am_pets::letters::EXPORT;
use am_pets::{LetterPack, Mascot, Mood, Size};

const FILES: &[(&str, &str)] = &[
    (EXPORT, include_str!("export/export.toml")),
    ("glyph_idle-1.txt", include_str!("export/glyph_idle-1.txt")),
    ("glyph_idle-2.txt", include_str!("export/glyph_idle-2.txt")),
    ("glyph_failed-1.txt", include_str!("export/glyph_failed-1.txt")),
];

#[test]
fn an_aseprite_export_loads() {
    let pack = LetterPack::parse(include_str!("export/pack.toml"), FILES).unwrap();
    assert_eq!(pack.name(), "exported");
    assert_eq!(pack.sizes(), &[Size::Glyph]);
    assert_eq!(pack.palette().len(), 3);
    assert_eq!(pack.poses(Mood::Idle), ["idle-1", "idle-2"]);
    assert_eq!(pack.poses(Mood::Waiting), ["idle-2"]);
    let row = |mood, t| pack.letters(Size::Glyph, mood, t, true)[0].iter().collect::<String>();
    assert_eq!(row(Mood::Idle, 0), "AAAAAA");
    assert_eq!(row(Mood::Failed, 0), "CCCCCC");
}

/// The Aseprite file the export above came from reads to the same sprites and palette.
#[cfg(feature = "aseprite")]
#[test]
fn the_aseprite_file_reads_as_the_export_does() {
    let sprite: &[u8] = include_bytes!("export/pet.aseprite");
    let read = am_pets::aseprite::files(&[("pet.aseprite", sprite)]).unwrap();
    let body =
        |t: &str| t.lines().filter(|l| !l.starts_with('#') && !l.trim().is_empty()).collect::<Vec<_>>().join("\n");
    for (name, text) in FILES {
        let got = read.iter().find(|(n, _)| n == name).map_or_else(|| panic!("no {name}"), |(_, t)| t.as_str());
        assert_eq!(body(got), body(text), "{name}");
    }
    let pack = LetterPack::parse_aseprite(include_str!("export/pack.toml"), &[], &[("pet.aseprite", sprite)]).unwrap();
    assert_eq!(pack.poses(Mood::Idle), ["idle-1", "idle-2"]);
}
