//! Allied's own token set passes every check: contrast, coverage, naming, component aliases, CJK prose, glyphs.

use std::path::PathBuf;

use am_tokens_gen::emit::Contexts;
use am_tokens_gen::{checks, FsLoader, Resolver};

#[test]
fn the_allied_set_passes_every_check() {
    let root = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../tokens/resolver.json");
    let contexts = Contexts::read(&Resolver::load(&FsLoader, &root).unwrap()).unwrap();
    let findings: Vec<String> = checks::run(&contexts).iter().map(ToString::to_string).collect();
    assert!(findings.is_empty(), "{} finding(s):\n{}", findings.len(), findings.join("\n"));
    assert!(checks::all_pairs(&contexts).len() > 200);
}
