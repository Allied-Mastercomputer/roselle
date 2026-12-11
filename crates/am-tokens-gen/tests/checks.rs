//! Allied's own token set passes every check: contrast, coverage, naming, component aliases, CJK prose, glyphs.

use std::path::PathBuf;

use am_tokens_gen::emit::Contexts;
use am_tokens_gen::{checks, FsLoader, Resolver};

#[test]
fn the_allied_set_passes_every_check() {
    let root = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tokens/resolver.json");
    let resolver = Resolver::load_with_themes(&FsLoader, &root).unwrap();
    let contexts = Contexts::read(&resolver).unwrap();
    let findings: Vec<String> = checks::run(&contexts).iter().map(ToString::to_string).collect();
    assert!(findings.is_empty(), "{} finding(s):\n{}", findings.len(), findings.join("\n"));
    assert!(checks::all_pairs(&contexts).len() > 200);
}

#[test]
fn every_shared_theme_passes_every_check() {
    let root = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tokens/resolver.json");
    let resolver = Resolver::load_with_themes(&FsLoader, &root).unwrap();
    for theme in resolver.themes() {
        let contexts = Contexts::read_theme(&resolver, theme).unwrap();
        let findings: Vec<String> = checks::run(&contexts).iter().map(ToString::to_string).collect();
        assert!(findings.is_empty(), "{theme}: {} finding(s):\n{}", findings.len(), findings.join("\n"));
    }
}

#[test]
fn terminal_pairs_are_measured_and_reported() {
    let root = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tokens/resolver.json");
    let contexts = Contexts::read(&Resolver::load(&FsLoader, &root).unwrap()).unwrap();
    let pairs = checks::terminal_pairs(&contexts);
    assert_eq!(pairs.len(), checks::all_pairs(&contexts).len());
    let below: Vec<String> =
        pairs.iter().filter(|p| !p.passes()).map(|p| checks::Finding::Contrast(p.clone()).to_string()).collect();
    println!("{} terminal pair(s) below their level (reported, not failed):\n{}", below.len(), below.join("\n"));
}
