//! Reads Allied's own token source (`tokens/` in this crate) in every context.

use std::path::PathBuf;

use am_tokens_gen::{FsLoader, Resolver, TokenSet, Type};

fn source() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tokens/resolver.json")
}

#[test]
fn every_context_of_the_source_reads() {
    let resolver = Resolver::load(&FsLoader, &source()).unwrap();
    let inputs = resolver.inputs();
    assert_eq!(inputs.len(), 12, "three layers, two modes, two densities");
    for input in &inputs {
        let set = TokenSet::read(&resolver.merged(input).unwrap()).unwrap_or_else(|e| panic!("{input:?}: {e}"));
        assert!(set.len() > 300, "{input:?}: {} tokens", set.len());
        for token in set.under("color") {
            assert_eq!(token.ty, Type::Color, "{}", token.path);
        }
        let ground = set.get("color.surface.ground").unwrap();
        assert!(ground.alias.as_deref().is_some_and(|a| a.starts_with("primitive.color.background.")));
        let term = &ground.extension("allied").unwrap()["term"];
        assert!(term["true"].is_string() && term["256"].is_u64(), "{input:?}: {term}");
        assert!(set.group_extension("tui.glyph", "allied").is_some());
    }
}
