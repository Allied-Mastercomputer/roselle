use serde_json::{Map, Value as Json};

use crate::{Error, Type};

/// A token as the merged tree holds it, before its aliases are resolved.
#[derive(Debug, Clone)]
pub(crate) struct RawToken {
    /// The dotted path (`color.text.primary`).
    pub path: String,
    /// The token's own `$type`.
    pub own_type: Option<Type>,
    /// The `$type` of the closest group that sets one.
    pub group_type: Option<Type>,
    /// `$value` as written.
    pub value: Json,
    /// `$description`.
    pub description: Option<String>,
    /// `$extensions`, kept whole.
    pub extensions: Map<String, Json>,
    /// `$deprecated` is set (true or an explanation).
    pub deprecated: bool,
}

/// Every token of a merged tree, in document order.
pub(crate) fn tokens(tree: &Json) -> Result<Vec<RawToken>, Error> {
    let mut out = Vec::new();
    let root = tree.as_object().ok_or_else(|| Error::BadName { path: String::new() })?;
    group(root, "", None, &mut out)?;
    Ok(out)
}

fn type_of(object: &Map<String, Json>, path: &str) -> Result<Option<Type>, Error> {
    match object.get("$type") {
        None => Ok(None),
        Some(Json::String(name)) => {
            Type::parse(name).map(Some).ok_or_else(|| Error::UnknownType { path: path.to_owned(), ty: name.clone() })
        }
        Some(other) => Err(Error::UnknownType { path: path.to_owned(), ty: other.to_string() }),
    }
}

fn child_path(parent: &str, name: &str) -> String {
    if parent.is_empty() {
        name.to_owned()
    } else {
        format!("{parent}.{name}")
    }
}

/// Whether `key` names a child (a token or group) rather than a property of the format.
fn is_child(key: &str) -> bool {
    !key.starts_with('$') || key == "$root"
}

fn group(
    object: &Map<String, Json>,
    path: &str,
    inherited: Option<Type>,
    out: &mut Vec<RawToken>,
) -> Result<(), Error> {
    let group_type = type_of(object, path)?.or(inherited);
    for (name, child) in object.iter().filter(|(k, _)| is_child(k)) {
        let child_path = child_path(path, name);
        if name.is_empty() || name.contains(['{', '}', '.']) {
            return Err(Error::BadName { path: child_path });
        }
        let Some(child) = child.as_object() else {
            return Err(Error::BadName { path: child_path });
        };
        if child.contains_key("$value") {
            if child.keys().any(|k| is_child(k)) {
                return Err(Error::TokenWithChildren { path: child_path });
            }
            out.push(token(child, child_path, group_type)?);
        } else {
            group(child, &child_path, group_type, out)?;
        }
    }
    Ok(())
}

fn token(object: &Map<String, Json>, path: String, group_type: Option<Type>) -> Result<RawToken, Error> {
    Ok(RawToken {
        own_type: type_of(object, &path)?,
        group_type,
        value: object.get("$value").cloned().unwrap_or(Json::Null),
        description: object.get("$description").and_then(Json::as_str).map(str::to_owned),
        extensions: object.get("$extensions").and_then(Json::as_object).cloned().unwrap_or_default(),
        deprecated: match object.get("$deprecated") {
            Some(Json::Bool(b)) => *b,
            Some(Json::String(_)) => true,
            _ => false,
        },
        path,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn groups_pass_their_type_down_and_tokens_keep_order() {
        let raw = tokens(&json!({
            "color": { "$type": "color",
                "bg": { "$value": 1, "$description": "ground", "$extensions": { "x": { "y": 1 } } },
                "accent": { "$root": { "$value": 2 }, "strong": { "$type": "number", "$value": 3, "$deprecated": "use x" } } },
            "space": { "row": { "$value": 4 } }
        }))
        .unwrap();
        let paths: Vec<_> = raw.iter().map(|t| t.path.as_str()).collect();
        assert_eq!(paths, ["color.bg", "color.accent.$root", "color.accent.strong", "space.row"]);
        assert_eq!(raw[0].group_type, Some(Type::Color));
        assert_eq!(raw[0].description.as_deref(), Some("ground"));
        assert_eq!(raw[0].extensions["x"], json!({ "y": 1 }));
        assert_eq!((raw[2].own_type, raw[2].deprecated), (Some(Type::Number), true));
        assert_eq!(raw[3].group_type, None);
    }

    #[test]
    fn malformed_trees_are_refused() {
        assert!(matches!(
            tokens(&json!({ "a": { "$value": 1, "b": { "$value": 2 } } })),
            Err(Error::TokenWithChildren { .. })
        ));
        assert!(matches!(tokens(&json!({ "a{b": { "$value": 1 } })), Err(Error::BadName { .. })));
        assert!(matches!(
            tokens(&json!({ "a": { "$type": "colour", "b": { "$value": 1 } } })),
            Err(Error::UnknownType { .. })
        ));
        assert!(matches!(tokens(&json!({ "a": 3 })), Err(Error::BadName { .. })));
    }
}
