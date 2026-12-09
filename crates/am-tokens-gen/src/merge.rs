use serde_json::Value as Json;

/// Merges `over` into `base` as the resolver merges sources: objects merge key by key, a token's `$value` and any
/// non-object replace what was there.
pub(crate) fn merge_into(base: &mut Json, over: &Json) {
    match (base, over) {
        (Json::Object(base), Json::Object(over)) => {
            for (key, value) in over {
                match base.get_mut(key) {
                    Some(slot) if key != "$value" && slot.is_object() && value.is_object() => merge_into(slot, value),
                    _ => {
                        base.insert(key.clone(), value.clone());
                    }
                }
            }
        }
        (base, over) => *base = over.clone(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn groups_merge_and_values_replace_whole() {
        let mut base = json!({
            "color": { "$type": "color", "bg": { "$value": { "colorSpace": "oklch", "components": [0.1, 0, 0], "hex": "#000" },
                       "$extensions": { "a": 1 } } },
            "space": { "$value": 4 }
        });
        merge_into(
            &mut base,
            &json!({
                "color": { "bg": { "$value": { "colorSpace": "oklch", "components": [0.9, 0, 0] } }, "fg": { "$value": 1 } }
            }),
        );
        assert_eq!(base["color"]["bg"]["$value"], json!({ "colorSpace": "oklch", "components": [0.9, 0, 0] }));
        assert_eq!(base["color"]["bg"]["$extensions"], json!({ "a": 1 }));
        assert_eq!(base["color"]["$type"], json!("color"));
        assert_eq!(base["color"]["fg"]["$value"], json!(1));
        assert_eq!(base["space"]["$value"], json!(4));
    }
}
