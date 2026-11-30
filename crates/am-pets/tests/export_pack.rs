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

/// A pack file's palette names the Aseprite colours: a colour it names keeps that letter (its motions find it), a
/// letter it gives another colour is never handed out again, and every pixel keeps its colour.
#[cfg(feature = "aseprite")]
#[test]
fn the_pack_files_palette_keeps_its_letters() {
    use am_pets::Paint;
    let sprite: &[u8] = include_bytes!("export/pet.aseprite");
    let pack_file = "name = \"named\"\n[palette]\nK = \"#07081a\"\nE = \"#ffd36b\"\nB = \"#123456\"\n[moods]\nworking = [\"idle-1\"]\nwaiting = [\"idle-2\"]\n[twinkle]\nK = \"E/1\"\n";
    let pack = LetterPack::parse_aseprite(pack_file, &[], &[("pet.aseprite", sprite)]).unwrap();
    let row = |mood, t, anim| pack.letters(Size::Glyph, mood, t, anim)[0].iter().collect::<String>();
    assert_eq!(row(Mood::Idle, 0, false), "KKKKKK", "the night keeps K");
    assert_eq!(pack.colour('K'), Some(Paint::hex(0x07_08_1a)));
    let failed = row(Mood::Failed, 0, false);
    assert!(failed.chars().all(|c| c == 'A'), "a colour the pack does not name takes a free letter: {failed}");
    assert_eq!(pack.colour('A'), Some(Paint::hex(0xc8_1e_1e)), "and keeps its colour");
    assert_eq!(pack.colour('B'), Some(Paint::hex(0x12_34_56)), "B stays the pack's, unused by the sprite");
    assert!(row(Mood::Idle, 0, true).contains('E'), "the twinkle K → E applies to the sprite's K");
}
