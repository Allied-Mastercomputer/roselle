//! Lists every file of `tokens/` for `src/embedded.rs`, so a new theme is two files dropped into `tokens/themes/`.

use std::fmt::Write as _;
use std::path::{Path, PathBuf};
use std::{env, fs};

fn collect(dir: &Path, out: &mut Vec<PathBuf>) -> std::io::Result<()> {
    for entry in fs::read_dir(dir)? {
        let path = entry?.path();
        if path.is_dir() {
            collect(&path, out)?;
        } else {
            out.push(path);
        }
    }
    Ok(())
}

fn main() -> std::io::Result<()> {
    let root = PathBuf::from(env::var("CARGO_MANIFEST_DIR").map_err(std::io::Error::other)?);
    let mut files = Vec::new();
    collect(&root.join("tokens"), &mut files)?;
    files.sort();
    let mut source = String::from("&[\n");
    for file in &files {
        let relative = file.strip_prefix(&root).map_err(std::io::Error::other)?;
        let relative = relative.to_string_lossy().replace('\\', "/");
        let _ = writeln!(source, "    ({relative:?}, include_str!({:?})),", file.display().to_string());
    }
    source.push_str("]\n");
    let out = PathBuf::from(env::var("OUT_DIR").map_err(std::io::Error::other)?);
    fs::write(out.join("allied_files.rs"), source)?;
    println!("cargo:rerun-if-changed=tokens");
    Ok(())
}
