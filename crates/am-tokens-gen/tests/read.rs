//! Reads the fixture token set from disk through its resolver, in every context.

use std::path::PathBuf;

use am_tokens_gen::{FsLoader, Resolver, TokenSet, Value};

fn fixture(name: &str) -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures").join(name).join("resolver.json")
}

#[test]
fn every_context_reads_and_modes_swap_the_aliases() {
    let resolver = Resolver::load(&FsLoader, &fixture("basic")).unwrap();
    let inputs = resolver.inputs();
    assert_eq!(inputs.len(), 2);
    let sets: Vec<TokenSet> = inputs.iter().map(|i| TokenSet::read(&resolver.merged(i).unwrap()).unwrap()).collect();
    let ground = |set: &TokenSet| match &set.get("color.surface.ground").unwrap().value {
        Value::Color(c) => c.oklch.l,
        other => panic!("not a colour: {other:?}"),
    };
    assert!(ground(&sets[0]) > 0.9 && ground(&sets[1]) < 0.3);
    let text = sets[1].get("color.text.primary").unwrap();
    assert_eq!(text.alias.as_deref(), Some("color.neutral.50"));
    assert!(text.extension("allied").is_some());
    assert_eq!(sets[0].get("color.surface.ground").unwrap().description.as_deref(), Some("Screen ground."));
}
