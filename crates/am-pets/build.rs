//! Embeds the pets this crate brings (`pets/<name>/`: a pack file and Aseprite files), so a new pet is a new folder
//! and no code: the folders are listed here at build time.

use std::fmt::Write as _;
use std::path::{Path, PathBuf};

fn main() {
    let dir = Path::new(&std::env::var("CARGO_MANIFEST_DIR").unwrap_or_default()).join("pets");
    println!("cargo:rerun-if-changed={}", dir.display());
    let mut out = String::from(
        "/// A pet folder of `pets/`: its name, its pack file and its Aseprite files.\n\
         pub type Folder = (&'static str, &'static str, &'static [(&'static str, &'static [u8])]);\n\
         /// Every pet folder, by name.\n\
         pub const FOLDERS: &[Folder] = &[\n",
    );
    for folder in sorted(&dir, |p| p.join("pack.toml").is_file()) {
        println!("cargo:rerun-if-changed={}", folder.display());
        let name = file_name(&folder);
        let _ = write!(out, "    ({name:?}, include_str!({:?}), &[", folder.join("pack.toml").display().to_string());
        let sprites = sorted(&folder, |p| {
            p.extension().is_some_and(|e| e.eq_ignore_ascii_case("aseprite") || e.eq_ignore_ascii_case("ase"))
        });
        for sprite in sprites {
            let _ = write!(out, "({:?}, include_bytes!({:?})), ", file_name(&sprite), sprite.display().to_string());
        }
        out.push_str("]),\n");
    }
    out.push_str("];\n");
    let target = Path::new(&std::env::var("OUT_DIR").unwrap_or_default()).join("bundled.rs");
    if let Err(e) = std::fs::write(&target, out) {
        println!("cargo:warning=cannot write {}: {e}", target.display());
    }
}

/// The entries of `dir` that `keep` accepts, by name.
fn sorted(dir: &Path, keep: impl Fn(&Path) -> bool) -> Vec<PathBuf> {
    let mut paths: Vec<PathBuf> = std::fs::read_dir(dir)
        .map_or_else(|_| Vec::new(), |rd| rd.filter_map(Result::ok).map(|e| e.path()).filter(|p| keep(p)).collect());
    paths.sort();
    paths
}

fn file_name(path: &Path) -> String {
    path.file_name().map_or_else(String::new, |n| n.to_string_lossy().into_owned())
}
