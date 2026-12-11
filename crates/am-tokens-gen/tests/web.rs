//! The web outputs tie Tailwind's spacing to the tokens.

use am_tokens_gen::allied;
use am_tokens_gen::emit::{web, Contexts};

#[test]
fn tailwind_spacing_reads_the_space_and_density_tokens() {
    let css = web::theme_css(&Contexts::read(&allied().unwrap()).unwrap());
    assert!(css.contains("--spacing: var(--am-primitive-space-4);"));
    assert!(css.contains("--spacing-4: var(--am-primitive-space-16);"));
    assert!(css.contains("--spacing-1\\.5: var(--am-primitive-space-6);"));
    assert!(css.contains("--spacing-item-padding-y: var(--am-density-item-padding-y);"));
    assert!(css.contains("--spacing-card-padding: var(--am-density-card-padding);"));
}
