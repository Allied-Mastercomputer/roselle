//! The pets this crate brings (feature `aseprite`): each folder of `pets/`, a pack file and Aseprite files, read
//! once as a [`LetterPack`]. An app offers them after its own (`am-tui-kit`'s `mascot::install` adds them), so a
//! new pet here reaches every app that takes the new version.

use std::sync::OnceLock;

use crate::letters::{LetterPack, PackError};

include!(concat!(env!("OUT_DIR"), "/bundled.rs"));

/// The pets this crate brings, by folder name, each read once; why a folder's files do not make a pack.
pub fn read() -> &'static [Result<&'static LetterPack, (&'static str, PackError)>] {
    static READ: OnceLock<Vec<Result<&'static LetterPack, (&'static str, PackError)>>> = OnceLock::new();
    READ.get_or_init(|| {
        FOLDERS
            .iter()
            .map(|(folder, pack, sprites)| {
                LetterPack::parse_aseprite(pack, &[], sprites).map(LetterPack::leak).map_err(|e| (*folder, e))
            })
            .collect()
    })
}

/// The pets this crate brings that read, by folder name.
pub fn pets() -> impl Iterator<Item = &'static LetterPack> {
    read().iter().filter_map(|r| r.as_ref().ok().copied())
}

#[cfg(test)]
mod tests {
    #![allow(clippy::unwrap_used, reason = "tests")]

    use super::*;
    use crate::{Mascot, Mood, Size};

    #[test]
    fn every_bundled_pet_reads_with_its_moods_and_its_pack_files_letters() {
        assert!(!FOLDERS.is_empty(), "the crate brings a pet");
        for r in read() {
            let pack = r.as_ref().map_err(|(folder, e)| format!("{folder}: {e}")).unwrap();
            for mood in [Mood::Idle, Mood::Working, Mood::Waiting, Mood::Failed] {
                assert!(!pack.poses(mood).is_empty(), "{}: {mood:?}", pack.name());
            }
            let size = pack.sizes()[0];
            let still = pack.letters(size, Mood::Idle, 0, false);
            assert!(still.iter().flatten().all(|c| *c == '.' || pack.colour(*c).is_some()), "{}", pack.name());
        }
        assert_eq!(pets().map(Mascot::name).collect::<Vec<_>>(), ["new-cat"]);
        let cat = pets().next().unwrap();
        assert_eq!(cat.sizes(), &[Size::Big]);
        let twinkled = (0..40).any(|t| cat.letters(Size::Big, Mood::Idle, t, true).iter().flatten().any(|c| *c == 'S'));
        assert!(twinkled, "the stars twinkle: the pack file's letters reached the sprite");
    }
}
