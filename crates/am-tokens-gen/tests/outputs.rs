//! The generated files equal what the source generates now; `AM_TOKENS_BLESS=1` rewrites the stale ones.

use std::path::PathBuf;

#[test]
fn generated_files_are_fresh() {
    let root = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..");
    let outputs = am_tokens_gen::emit::allied(&root).unwrap();
    let bless = std::env::var_os("AM_TOKENS_BLESS").is_some();
    let mut stale = Vec::new();
    for output in outputs {
        let path = root.join(&output.path);
        if std::fs::read_to_string(&path).ok().as_deref() == Some(output.contents.as_str()) {
            continue;
        }
        if bless {
            std::fs::create_dir_all(path.parent().unwrap()).unwrap();
            std::fs::write(&path, &output.contents).unwrap();
        } else {
            stale.push(output.path);
        }
    }
    assert!(
        stale.is_empty(),
        "stale generated files (AM_TOKENS_BLESS=1 cargo test -p am-tokens-gen --test outputs): {stale:?}"
    );
}
