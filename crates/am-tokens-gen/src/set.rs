use std::collections::HashMap;

use serde_json::{Map, Value as Json};

use crate::tree::{self, RawToken};
use crate::{Error, Type, Value};

/// A token with its aliases resolved.
#[derive(Debug, Clone, PartialEq)]
pub struct Token {
    /// The dotted path (`color.text.primary`).
    pub path: String,
    /// Its type: its own, its alias target's, or its group's.
    pub ty: Type,
    /// The resolved value.
    pub value: Value,
    /// The token a whole-value alias points at, as written (`color.neutral.900`).
    pub alias: Option<String>,
    /// `$description`.
    pub description: Option<String>,
    /// `$extensions`, kept whole.
    pub extensions: Map<String, Json>,
    /// `$deprecated` is set.
    pub deprecated: bool,
}

impl Token {
    /// The extension data under `key` (such as `allied`).
    #[must_use]
    pub fn extension(&self, key: &str) -> Option<&Json> {
        self.extensions.get(key)
    }
}

/// The tokens of one resolved context, in document order.
#[derive(Debug, Clone, Default)]
pub struct TokenSet {
    tokens: Vec<Token>,
    index: HashMap<String, usize>,
    group_extensions: Vec<(String, Map<String, Json>)>,
}

impl TokenSet {
    /// Reads a merged tree (from [`crate::Resolver::merged`]) into resolved tokens.
    pub fn read(tree: &Json) -> Result<TokenSet, Error> {
        let tree::Tree { tokens: raw, group_extensions } = tree::read(tree)?;
        let mut resolving = Resolving {
            raw: raw.iter().map(|t| (t.path.as_str(), t)).collect(),
            done: HashMap::new(),
            stack: Vec::new(),
        };
        let mut set = TokenSet { group_extensions, ..TokenSet::default() };
        for token in &raw {
            let (ty, json) = resolving.token(&token.path)?;
            let value = Value::parse(ty, &json, &token.path)?;
            set.index.insert(token.path.clone(), set.tokens.len());
            set.tokens.push(Token {
                path: token.path.clone(),
                ty,
                value,
                alias: alias_target(&token.value).map(str::to_owned),
                description: token.description.clone(),
                extensions: token.extensions.clone(),
                deprecated: token.deprecated,
            });
        }
        Ok(set)
    }

    /// The token at `path`.
    #[must_use]
    pub fn get(&self, path: &str) -> Option<&Token> {
        self.index.get(path).map(|&i| &self.tokens[i])
    }

    /// Every token, in document order.
    pub fn iter(&self) -> impl Iterator<Item = &Token> {
        self.tokens.iter()
    }

    /// The tokens under the group `prefix` (`color.text` gives `color.text.*` at any depth).
    pub fn under<'a>(&'a self, prefix: &'a str) -> impl Iterator<Item = &'a Token> + 'a {
        self.tokens.iter().filter(move |t| t.path.strip_prefix(prefix).is_some_and(|rest| rest.starts_with('.')))
    }

    /// The extension data under `key` on the group at `path` (such as the glyph sets on `tui.glyph`).
    #[must_use]
    pub fn group_extension(&self, path: &str, key: &str) -> Option<&Json> {
        self.group_extensions.iter().find(|(p, _)| p == path).and_then(|(_, e)| e.get(key))
    }

    /// How many tokens the set holds.
    #[must_use]
    pub fn len(&self) -> usize {
        self.tokens.len()
    }

    /// Whether the set holds no token.
    #[must_use]
    pub fn is_empty(&self) -> bool {
        self.tokens.is_empty()
    }
}

/// The target of a whole-value alias (`"{color.neutral.900}"` gives `color.neutral.900`).
fn alias_target(json: &Json) -> Option<&str> {
    json.as_str()?.strip_prefix('{')?.strip_suffix('}')
}

/// Alias resolution with memo and a cycle guard.
struct Resolving<'a> {
    raw: HashMap<&'a str, &'a RawToken>,
    done: HashMap<String, (Type, Json)>,
    stack: Vec<String>,
}

impl Resolving<'_> {
    /// The type and the fully resolved JSON value of the token at `path`.
    fn token(&mut self, path: &str) -> Result<(Type, Json), Error> {
        if let Some(done) = self.done.get(path) {
            return Ok(done.clone());
        }
        if self.stack.iter().any(|p| p == path) {
            return Err(Error::AliasCycle { path: path.to_owned() });
        }
        let raw = self.raw[path];
        self.stack.push(path.to_owned());
        let (alias_type, json) = match alias_target(&raw.value) {
            Some(target) => {
                let (ty, json) = self.target(path, target)?;
                (Some(ty), json)
            }
            None => (None, self.deep(path, &raw.value)?),
        };
        self.stack.pop();
        let ty =
            raw.own_type.or(alias_type).or(raw.group_type).ok_or_else(|| Error::NoType { path: path.to_owned() })?;
        self.done.insert(path.to_owned(), (ty, json.clone()));
        Ok((ty, json))
    }

    fn target(&mut self, from: &str, target: &str) -> Result<(Type, Json), Error> {
        if !self.raw.contains_key(target) {
            return Err(Error::BadAlias { path: from.to_owned(), target: target.to_owned() });
        }
        self.token(target)
    }

    /// `json` with every alias inside it (in composite fields and lists) replaced by its target's value.
    fn deep(&mut self, from: &str, json: &Json) -> Result<Json, Error> {
        Ok(match json {
            Json::String(_) if alias_target(json).is_some() => {
                let target = alias_target(json).unwrap_or_default();
                self.target(from, target)?.1
            }
            Json::Array(items) => Json::Array(items.iter().map(|i| self.deep(from, i)).collect::<Result<_, _>>()?),
            Json::Object(fields) => {
                let mut out = Map::new();
                for (key, field) in fields {
                    out.insert(key.clone(), self.deep(from, field)?);
                }
                Json::Object(out)
            }
            other => other.clone(),
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{Dimension, DimensionUnit};
    use serde_json::json;

    #[test]
    fn aliases_resolve_with_their_types() {
        let set = TokenSet::read(&json!({
            "space": { "$type": "dimension", "4": { "$value": { "value": 16, "unit": "px" } } },
            "radius": { "card": { "$value": "{space.4}" } },
            "border": { "$type": "border", "card": { "$value": {
                "color": "{color.line}", "width": { "value": 1, "unit": "px" }, "style": "solid" } } },
            "color": { "$type": "color", "line": { "$value": { "colorSpace": "oklch", "components": [0.5, 0, 0] } } }
        }))
        .unwrap();
        let card = set.get("radius.card").unwrap();
        assert_eq!(card.ty, Type::Dimension);
        assert_eq!(card.alias.as_deref(), Some("space.4"));
        assert_eq!(card.value, Value::Dimension(Dimension { value: 16.0, unit: DimensionUnit::Px }));
        assert!(
            matches!(&set.get("border.card").unwrap().value, Value::Border(b) if (b.color.oklch.l - 0.5).abs() < 1e-12)
        );
        assert_eq!(set.under("space").count(), 1);
        assert_eq!(set.len(), 4);
    }

    #[test]
    fn broken_aliases_are_refused() {
        let cycle = json!({ "n": { "$type": "number", "a": { "$value": "{n.b}" }, "b": { "$value": "{n.a}" } } });
        assert!(matches!(TokenSet::read(&cycle), Err(Error::AliasCycle { .. })));
        let dangling = json!({ "n": { "$type": "number", "a": { "$value": "{n.zz}" } } });
        assert!(matches!(TokenSet::read(&dangling), Err(Error::BadAlias { target, .. }) if target == "n.zz"));
        let untyped = json!({ "n": { "a": { "$value": 1 } } });
        assert!(matches!(TokenSet::read(&untyped), Err(Error::NoType { .. })));
    }
}
