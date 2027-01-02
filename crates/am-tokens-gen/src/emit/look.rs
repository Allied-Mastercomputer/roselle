//! What an app's theme sets for single components: the tokens under `look`. A component reads its own token and, where no
//! theme sets it, what it always read; so the outputs carry the names and never a default, which would hide the layer, the
//! density or the theme a component stands in.

use std::fmt::Write as _;

use super::web::{declarations, var_name};
use crate::{Error, Token, TokenSet, Value};

/// The group of these tokens.
pub const GROUP: &str = "look";

/// Whether a token is one of them.
#[must_use]
pub fn is_look(token: &Token) -> bool {
    token.path.strip_prefix(GROUP).is_some_and(|rest| rest.starts_with('.'))
}

/// The looks `theme` sets: those that name another token than `base` does, or hold another value of their own. A name no
/// component reads, or a value of another kind, is refused.
pub fn set_by<'a>(base: &TokenSet, theme: &'a TokenSet) -> Result<Vec<&'a Token>, Error> {
    let mut out = Vec::new();
    for token in theme.under(GROUP) {
        let Some(known) = base.get(&token.path) else {
            return Err(Error::Emit { what: format!("a theme sets {}, which no component reads", token.path) });
        };
        if known.ty != token.ty {
            return Err(Error::Emit { what: format!("{} is a {}, not a {}", token.path, known.ty, token.ty) });
        }
        let follows = if known.alias.is_some() || token.alias.is_some() {
            known.alias == token.alias
        } else {
            known.value == token.value
        };
        if !follows {
            out.push(token);
        }
    }
    Ok(out)
}

/// The declarations of one look. An alias stays one in every part, so it follows the layer it is read in.
fn parts(token: &Token) -> Vec<(String, String)> {
    let own = declarations(&Token { alias: None, ..token.clone() }, false);
    let Some(target) = &token.alias else { return own };
    let (name, target) = (var_name(&token.path), var_name(target));
    own.into_iter()
        .map(|(part, _)| {
            let value = format!("var({target}{})", part.strip_prefix(name.as_str()).unwrap_or_default());
            (part, value)
        })
        .collect()
}

/// The declarations of the looks a theme sets.
#[must_use]
pub fn css(tokens: &[&Token]) -> Vec<(String, String)> {
    tokens.iter().flat_map(|t| parts(t)).collect()
}

/// Every look as unset, so a theme inside another one starts afresh.
#[must_use]
pub fn unset<'a>(tokens: impl Iterator<Item = &'a Token>) -> Vec<(String, String)> {
    tokens.flat_map(parts).map(|(name, _)| (name, "initial".to_owned())).collect()
}

/// The durations of the looks a theme sets, at 0 ms.
#[must_use]
pub fn still(tokens: &[&Token]) -> Vec<(String, String)> {
    tokens
        .iter()
        .filter(|t| matches!(t.value, Value::Transition(_)))
        .flat_map(|t| declarations(&Token { alias: None, ..(*t).clone() }, true))
        .collect()
}

/// The components that have a look, in source order, each with its tokens.
#[must_use]
pub fn components(set: &TokenSet) -> Vec<(String, Vec<&Token>)> {
    let mut out: Vec<(String, Vec<&Token>)> = Vec::new();
    for token in set.under(GROUP) {
        let name = token.path.split('.').nth(1).unwrap_or_default();
        match out.last_mut() {
            Some((last, tokens)) if last == name => tokens.push(token),
            _ => out.push((name.to_owned(), vec![token])),
        }
    }
    out
}

/// The part of a path after its component (`look.tabs.line-width` gives `line-width`).
#[must_use]
pub fn part(token: &Token) -> &str {
    token.path.splitn(3, '.').nth(2).unwrap_or_default()
}

/// The names of the looks for TypeScript.
#[must_use]
pub fn names_ts(set: &TokenSet) -> String {
    let mut out = String::from(
        "\n/** What a theme may set for one component alone, by token path; a component falls back to its surroundings. */\nexport const lookVar = {\n",
    );
    for token in set.under(GROUP) {
        let _ = writeln!(out, "  {:?}: {:?},", token.path, var_name(&token.path));
    }
    out.push_str("} as const;\n");
    out
}
