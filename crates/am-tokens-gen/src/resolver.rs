use std::collections::{BTreeMap, HashMap};
use std::path::{Path, PathBuf};

use serde_json::{Map, Value as Json};

use crate::merge::merge_into;
use crate::Error;

/// Where documents come from: the file system, or memory in tests.
pub trait Loader {
    /// The JSON document at `path`.
    fn load(&self, path: &Path) -> Result<Json, Error>;

    /// The files directly in `dir`, sorted; none when the folder does not exist.
    fn list(&self, _dir: &Path) -> Result<Vec<PathBuf>, Error> {
        Ok(Vec::new())
    }
}

/// Reads documents from the file system.
#[derive(Debug, Clone, Copy, Default)]
pub struct FsLoader;

impl Loader for FsLoader {
    fn load(&self, path: &Path) -> Result<Json, Error> {
        let file = path.display().to_string();
        let text = std::fs::read_to_string(path).map_err(|source| Error::Read { file: file.clone(), source })?;
        serde_json::from_str(&text).map_err(|source| Error::Json { file, source })
    }

    fn list(&self, dir: &Path) -> Result<Vec<PathBuf>, Error> {
        let entries = match std::fs::read_dir(dir) {
            Ok(entries) => entries,
            Err(source) if source.kind() == std::io::ErrorKind::NotFound => return Ok(Vec::new()),
            Err(source) => return Err(Error::Read { file: dir.display().to_string(), source }),
        };
        let mut paths: Vec<PathBuf> = entries.flatten().map(|e| e.path()).filter(|p| p.is_file()).collect();
        paths.sort();
        Ok(paths)
    }
}

/// Documents held in memory, by path.
#[derive(Debug, Clone, Default)]
pub struct MapLoader {
    files: HashMap<PathBuf, String>,
}

impl MapLoader {
    /// The loader with one more document.
    #[must_use]
    pub fn with(mut self, path: impl Into<PathBuf>, json: &str) -> MapLoader {
        self.files.insert(path.into(), json.to_owned());
        self
    }
}

impl Loader for MapLoader {
    fn load(&self, path: &Path) -> Result<Json, Error> {
        let file = path.display().to_string();
        let text = self.files.get(path).ok_or_else(|| Error::Read {
            file: file.clone(),
            source: std::io::Error::from(std::io::ErrorKind::NotFound),
        })?;
        serde_json::from_str(text).map_err(|source| Error::Json { file, source })
    }

    fn list(&self, dir: &Path) -> Result<Vec<PathBuf>, Error> {
        let mut paths: Vec<PathBuf> = self.files.keys().filter(|p| p.parent() == Some(dir)).cloned().collect();
        paths.sort();
        Ok(paths)
    }
}

/// One context per modifier: modifier name → context name. A modifier left out takes its default.
pub type Input = BTreeMap<String, String>;

/// A modifier of the resolver: a named choice between contexts, each a list of token documents.
#[derive(Debug, Clone)]
pub struct Modifier {
    /// The modifier's name (`mode`, `theme`, `density`).
    pub name: String,
    /// The context taken when the input names none.
    pub default: Option<String>,
    /// Each context's sources, loaded, in declaration order.
    contexts: Vec<(String, Vec<Json>)>,
}

impl Modifier {
    /// The context names, in declaration order.
    pub fn context_names(&self) -> impl Iterator<Item = &str> {
        self.contexts.iter().map(|(name, _)| name.as_str())
    }

    fn sources(&self, context: &str) -> Option<&[Json]> {
        self.contexts.iter().find(|(name, _)| name == context).map(|(_, sources)| sources.as_slice())
    }
}

/// A step of the resolution order.
#[derive(Debug, Clone)]
enum Step {
    /// A set: its sources always apply.
    Set(Vec<Json>),
    /// A modifier, by its index in [`Resolver::modifiers`]: the chosen context's sources apply.
    Modifier(usize),
    /// The chosen theme's dark document, which applies on a dark ground only, after the mode's own sources.
    ThemeDark { mode: usize, theme: usize },
}

/// A DTCG resolver document, loaded with every source it names.
#[derive(Debug, Clone)]
pub struct Resolver {
    /// The resolver's name, if it gives one.
    pub name: Option<String>,
    /// The modifiers, in the order the resolution order meets them.
    pub modifiers: Vec<Modifier>,
    order: Vec<Step>,
    /// Each theme's dark document, by theme name.
    dark: Vec<(String, Json)>,
}

/// The resolver version this generator reads.
const VERSION: &str = "2025.10";

/// The modifier that picks a theme.
const THEME: &str = "theme";

/// The modifier that picks a ground.
const MODE: &str = "mode";

/// The theme with no overrides: Allied's own look. It is every resolver's default.
pub const NEUTRAL_THEME: &str = "neutral";

/// The name an app theme laid over the set by [`Resolver::with_theme`] takes.
pub const APP_THEME: &str = "app";

impl Resolver {
    /// Reads the resolver at `path` and every document it refers to (paths relative to the resolver's folder).
    pub fn load(loader: &dyn Loader, path: &Path) -> Result<Resolver, Error> {
        let doc = loader.load(path)?;
        let base = path.parent().map_or_else(PathBuf::new, Path::to_path_buf);
        Reading { loader, base, doc: &doc }.resolver()
    }

    /// Reads the resolver at `path` and the themes in the `themes` folder beside it.
    pub fn load_with_themes(loader: &dyn Loader, path: &Path) -> Result<Resolver, Error> {
        let base = path.parent().map_or_else(PathBuf::new, Path::to_path_buf);
        Resolver::load(loader, path)?.with_themes_from(loader, &base.join("themes"))
    }

    /// The resolver with every theme of `dir`: a theme is a pair `<name>.light.tokens.json` and
    /// `<name>.dark.tokens.json`, or seed colours in `<name>.seed.json` ([`crate::seed`]); the name in lowercase
    /// letters, digits and hyphens. A seed is expanded against the base colours in `../semantic/color.tokens.json`.
    pub fn with_themes_from(mut self, loader: &dyn Loader, dir: &Path) -> Result<Resolver, Error> {
        let mut pairs: BTreeMap<String, (Option<PathBuf>, Option<PathBuf>)> = BTreeMap::new();
        let mut seeds: BTreeMap<String, PathBuf> = BTreeMap::new();
        for path in loader.list(dir)? {
            let file = path.file_name().and_then(|f| f.to_str()).unwrap_or_default().to_owned();
            if let Some(name) = file.strip_suffix(".light.tokens.json") {
                pairs.entry(name.to_owned()).or_default().0 = Some(path);
            } else if let Some(name) = file.strip_suffix(".dark.tokens.json") {
                pairs.entry(name.to_owned()).or_default().1 = Some(path);
            } else if let Some(name) = file.strip_suffix(".seed.json") {
                seeds.insert(name.to_owned(), path);
            } else {
                return Err(fault(format!(
                    "{}: a theme file is <name>.light.tokens.json, <name>.dark.tokens.json or <name>.seed.json",
                    path.display()
                )));
            }
        }
        for (name, path) in seeds {
            let plain = |c: char| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-';
            if name.is_empty() || !name.chars().all(plain) {
                return Err(fault(format!("theme name {name}: lowercase letters, digits and hyphens only")));
            }
            if pairs.contains_key(&name) {
                return Err(fault(format!("theme {name} is both a seed and a light and dark pair")));
            }
            let base = loader.load(&dir.parent().unwrap_or(dir).join("semantic/color.tokens.json"))?;
            let (light, dark) =
                crate::seed::seed_theme(&name, &path.display().to_string(), &loader.load(&path)?, &base)?;
            self = self.add_theme(&name, light, dark, false)?;
        }
        for (name, (light, dark)) in pairs {
            let plain = |c: char| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-';
            if name.is_empty() || !name.chars().all(plain) {
                return Err(fault(format!("theme name {name}: lowercase letters, digits and hyphens only")));
            }
            let (Some(light), Some(dark)) = (light, dark) else {
                return Err(fault(format!("theme {name} needs both a light and a dark file")));
            };
            self = self.add_theme(&name, loader.load(&light)?, loader.load(&dark)?, false)?;
        }
        Ok(self)
    }

    /// The resolver with an app theme laid over it and chosen by default: `light` applies on both grounds, `dark`
    /// after the `mode` modifier's own sources on a dark ground.
    pub fn with_theme(self, light: Json, dark: Json) -> Result<Resolver, Error> {
        self.add_theme(APP_THEME, light, dark, true)
    }

    /// The resolver with a theme of its own, `light` and `dark` as in [`Resolver::with_theme`]; the default stays.
    pub fn with_shared_theme(self, name: &str, light: Json, dark: Json) -> Result<Resolver, Error> {
        self.add_theme(name, light, dark, false)
    }

    /// The names of the themes added to the resolver, besides [`NEUTRAL_THEME`].
    pub fn themes(&self) -> impl Iterator<Item = &str> {
        self.dark.iter().map(|(name, _)| name.as_str())
    }

    fn modifier_index(&self, name: &str) -> Option<usize> {
        self.modifiers.iter().position(|m| m.name == name)
    }

    fn add_theme(mut self, name: &str, light: Json, dark: Json, default: bool) -> Result<Resolver, Error> {
        if name == NEUTRAL_THEME || self.dark.iter().any(|(taken, _)| taken == name) {
            return Err(fault(format!("theme {name} is declared twice")));
        }
        let mode = self.modifier_index(MODE).ok_or_else(|| fault("a theme needs a mode modifier"))?;
        if self.modifier_index(THEME).is_none() {
            self.modifiers.push(Modifier {
                name: THEME.to_owned(),
                default: Some(NEUTRAL_THEME.to_owned()),
                contexts: vec![(NEUTRAL_THEME.to_owned(), Vec::new())],
            });
            let theme = self.modifiers.len() - 1;
            let first = self.order.iter().position(|s| matches!(s, Step::Modifier(_))).unwrap_or(self.order.len());
            self.order.insert(first, Step::Modifier(theme));
            let after_mode = self.order.iter().position(|s| matches!(s, Step::Modifier(i) if *i == mode));
            self.order.insert(after_mode.map_or(self.order.len(), |at| at + 1), Step::ThemeDark { mode, theme });
        }
        let index = self.modifier_index(THEME).ok_or_else(|| fault("a theme needs a theme modifier"))?;
        let modifier = &mut self.modifiers[index];
        modifier.contexts.push((name.to_owned(), vec![light]));
        if default {
            modifier.default = Some(name.to_owned());
        }
        self.dark.push((name.to_owned(), dark));
        Ok(self)
    }

    fn context<'a>(modifier: &'a Modifier, input: &'a Input) -> Result<&'a String, Error> {
        input
            .get(&modifier.name)
            .or(modifier.default.as_ref())
            .ok_or_else(|| Error::MissingContext { modifier: modifier.name.clone() })
    }

    /// Every combination of contexts, in declaration order (the first modifier varies slowest).
    #[must_use]
    pub fn inputs(&self) -> Vec<Input> {
        self.modifiers.iter().fold(vec![Input::new()], |inputs, modifier| {
            inputs
                .iter()
                .flat_map(|input| {
                    modifier.context_names().map(move |context| {
                        let mut next = input.clone();
                        next.insert(modifier.name.clone(), context.to_owned());
                        next
                    })
                })
                .collect()
        })
    }

    /// The merged token tree for `input`: the resolution order's sources, later ones overriding earlier ones.
    pub fn merged(&self, input: &Input) -> Result<Json, Error> {
        for name in input.keys() {
            if !self.modifiers.iter().any(|m| &m.name == name) {
                return Err(Error::UnknownModifier { name: name.clone() });
            }
        }
        let mut tree = Json::Object(Map::new());
        for step in &self.order {
            let sources = match step {
                Step::Set(sources) => sources.as_slice(),
                Step::Modifier(index) => {
                    let modifier = &self.modifiers[*index];
                    let context = Self::context(modifier, input)?;
                    modifier.sources(context).ok_or_else(|| Error::UnknownContext {
                        modifier: modifier.name.clone(),
                        context: context.clone(),
                    })?
                }
                Step::ThemeDark { mode, theme } => {
                    if Self::context(&self.modifiers[*mode], input)? == "dark" {
                        let chosen = Self::context(&self.modifiers[*theme], input)?;
                        if let Some((_, doc)) = self.dark.iter().find(|(name, _)| name == chosen) {
                            merge_into(&mut tree, doc);
                        }
                    }
                    continue;
                }
            };
            for source in sources {
                merge_into(&mut tree, source);
            }
        }
        Ok(tree)
    }
}

/// The state of reading one resolver document.
struct Reading<'a> {
    loader: &'a dyn Loader,
    base: PathBuf,
    doc: &'a Json,
}

fn fault(what: impl Into<String>) -> Error {
    Error::Resolver { what: what.into() }
}

impl Reading<'_> {
    fn resolver(&self) -> Result<Resolver, Error> {
        let root = self.doc.as_object().ok_or_else(|| fault("the document is not an object"))?;
        match root.get("version").and_then(Json::as_str) {
            Some(VERSION) => {}
            _ => return Err(fault(format!("version must be {VERSION}"))),
        }
        let order = root.get("resolutionOrder").and_then(Json::as_array).ok_or_else(|| fault("no resolutionOrder"))?;
        let mut resolver = Resolver {
            name: root.get("name").and_then(Json::as_str).map(str::to_owned),
            modifiers: Vec::new(),
            order: Vec::new(),
            dark: Vec::new(),
        };
        for entry in order {
            let step = self.step(entry, &mut resolver.modifiers)?;
            resolver.order.push(step);
        }
        Ok(resolver)
    }

    fn step(&self, entry: &Json, modifiers: &mut Vec<Modifier>) -> Result<Step, Error> {
        let object = entry.as_object().ok_or_else(|| fault("a resolutionOrder entry is not an object"))?;
        let (kind, name, body) = if let Some(reference) = object.get("$ref").and_then(Json::as_str) {
            let (kind, name) = Reading::pointer(reference)?;
            let body = self
                .doc
                .pointer(&format!("/{kind}/{name}"))
                .ok_or_else(|| fault(format!("{reference} names nothing")))?;
            (kind, name.to_owned(), body)
        } else {
            let kind = match object.get("type").and_then(Json::as_str) {
                Some("set") => "sets",
                Some("modifier") => "modifiers",
                _ => return Err(fault("an inline entry needs type set or modifier")),
            };
            let name =
                object.get("name").and_then(Json::as_str).ok_or_else(|| fault("an inline entry needs a name"))?;
            (kind, name.to_owned(), entry)
        };
        if kind == "sets" {
            return Ok(Step::Set(self.set_sources(body, &name)?));
        }
        if modifiers.iter().any(|m| m.name == name) {
            return Err(fault(format!("modifier {name} appears twice in resolutionOrder")));
        }
        modifiers.push(self.modifier(body, name)?);
        Ok(Step::Modifier(modifiers.len() - 1))
    }

    /// Splits `#/sets/name` or `#/modifiers/name`.
    fn pointer(reference: &str) -> Result<(&'static str, &str), Error> {
        if let Some(name) = reference.strip_prefix("#/sets/") {
            Ok(("sets", name))
        } else if let Some(name) = reference.strip_prefix("#/modifiers/") {
            Ok(("modifiers", name))
        } else {
            Err(fault(format!("{reference} is not a set or modifier pointer")))
        }
    }

    fn set_sources(&self, body: &Json, name: &str) -> Result<Vec<Json>, Error> {
        let sources =
            body.get("sources").and_then(Json::as_array).ok_or_else(|| fault(format!("set {name} has no sources")))?;
        self.sources(sources, false)
    }

    fn modifier(&self, body: &Json, name: String) -> Result<Modifier, Error> {
        let contexts = body
            .get("contexts")
            .and_then(Json::as_object)
            .ok_or_else(|| fault(format!("modifier {name} has no contexts")))?;
        if contexts.len() < 2 {
            return Err(fault(format!("modifier {name} needs at least two contexts")));
        }
        let mut loaded = Vec::new();
        for (context, sources) in contexts {
            let sources = sources.as_array().ok_or_else(|| fault(format!("context {name}.{context} is not a list")))?;
            loaded.push((context.clone(), self.sources(sources, true)?));
        }
        let default = body.get("default").and_then(Json::as_str).map(str::to_owned);
        if let Some(default) = &default {
            if !contexts.contains_key(default) {
                return Err(fault(format!("modifier {name} defaults to {default}, which is no context")));
            }
        }
        Ok(Modifier { name, default, contexts: loaded })
    }

    /// Loads a source list: inline token objects as they are, references from their files or from a set.
    fn sources(&self, sources: &[Json], sets_allowed: bool) -> Result<Vec<Json>, Error> {
        let mut out = Vec::new();
        for source in sources {
            let Some(reference) = source.get("$ref").and_then(Json::as_str) else {
                out.push(source.clone());
                continue;
            };
            if source.as_object().is_some_and(|o| o.len() > 1) {
                return Err(fault(format!("{reference}: keys beside $ref are not supported")));
            }
            if let Some(set) = reference.strip_prefix("#/sets/") {
                if !sets_allowed {
                    return Err(fault(format!("a set refers to the set {set}")));
                }
                let body = self
                    .doc
                    .pointer(&format!("/sets/{set}"))
                    .ok_or_else(|| fault(format!("{reference} names nothing")))?;
                out.extend(self.set_sources(body, set)?);
            } else if reference.starts_with('#') || reference.contains('#') || reference.contains("://") {
                return Err(fault(format!("{reference}: only file paths and set pointers are supported")));
            } else {
                out.push(self.loader.load(&self.base.join(reference))?);
            }
        }
        Ok(out)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn loader() -> MapLoader {
        MapLoader::default()
            .with(
                "t/resolver.json",
                r##"{
                  "version": "2025.10",
                  "name": "test",
                  "sets": { "base": { "sources": [ { "$ref": "base.json" }, { "extra": { "$type": "number", "$value": 1 } } ] } },
                  "modifiers": {
                    "mode": { "contexts": { "light": [], "dark": [ { "$ref": "dark.json" } ] }, "default": "light" }
                  },
                  "resolutionOrder": [
                    { "$ref": "#/sets/base" },
                    { "$ref": "#/modifiers/mode" },
                    { "type": "modifier", "name": "density",
                      "contexts": { "comfortable": [], "compact": [ { "space": { "row": { "$value": 2 } } } ] } }
                  ]
                }"##,
            )
            .with("t/base.json", r#"{ "space": { "$type": "number", "row": { "$value": 4 } }, "bg": { "$type": "number", "$value": 10 } }"#)
            .with("t/dark.json", r#"{ "bg": { "$value": 90 } }"#)
    }

    fn input(pairs: &[(&str, &str)]) -> Input {
        pairs.iter().map(|(m, c)| ((*m).to_owned(), (*c).to_owned())).collect()
    }

    #[test]
    fn contexts_pick_their_sources_and_later_sources_win() {
        let resolver = Resolver::load(&loader(), Path::new("t/resolver.json")).unwrap();
        assert_eq!(resolver.name.as_deref(), Some("test"));
        let light = resolver.merged(&input(&[("density", "comfortable")])).unwrap();
        assert_eq!(light["bg"]["$value"], json!(10));
        assert_eq!(light["extra"]["$value"], json!(1));
        let dark = resolver.merged(&input(&[("mode", "dark"), ("density", "compact")])).unwrap();
        assert_eq!(dark["bg"]["$value"], json!(90));
        assert_eq!(dark["space"]["row"]["$value"], json!(2));
        assert_eq!(dark["space"]["$type"], json!("number"));
    }

    #[test]
    fn inputs_cover_every_combination() {
        let resolver = Resolver::load(&loader(), Path::new("t/resolver.json")).unwrap();
        let inputs = resolver.inputs();
        assert_eq!(inputs.len(), 4);
        assert_eq!(inputs[0], input(&[("mode", "light"), ("density", "comfortable")]));
        assert_eq!(inputs[3], input(&[("mode", "dark"), ("density", "compact")]));
    }

    #[test]
    fn bad_inputs_are_refused() {
        let resolver = Resolver::load(&loader(), Path::new("t/resolver.json")).unwrap();
        assert!(
            matches!(resolver.merged(&input(&[])), Err(Error::MissingContext { modifier }) if modifier == "density")
        );
        assert!(matches!(
            resolver.merged(&input(&[("density", "loose")])),
            Err(Error::UnknownContext { context, .. }) if context == "loose"
        ));
        assert!(matches!(resolver.merged(&input(&[("brand", "x")])), Err(Error::UnknownModifier { .. })));
    }

    #[test]
    fn malformed_resolvers_are_refused() {
        let bad = |doc: &str| Resolver::load(&MapLoader::default().with("r.json", doc), Path::new("r.json")).is_err();
        assert!(bad(r#"{ "version": "2024", "resolutionOrder": [] }"#));
        assert!(bad(r#"{ "version": "2025.10" }"#));
        assert!(bad(r##"{ "version": "2025.10", "resolutionOrder": [ { "$ref": "#/sets/none" } ] }"##));
        assert!(bad(
            r##"{ "version": "2025.10", "modifiers": { "m": { "contexts": { "a": [] } } }, "resolutionOrder": [ { "$ref": "#/modifiers/m" } ] }"##
        ));
        assert!(bad(
            r#"{ "version": "2025.10", "resolutionOrder": [ { "type": "set", "name": "s", "sources": [ { "$ref": "missing.json" } ] } ] }"#
        ));
    }
}
