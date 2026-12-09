use crate::Type;

/// Why a token set could not be read.
#[derive(Debug, thiserror::Error)]
pub enum Error {
    /// A document could not be read.
    #[error("cannot read {file}")]
    Read {
        /// The document's path.
        file: String,
        /// The underlying failure.
        #[source]
        source: std::io::Error,
    },
    /// A document is not valid JSON.
    #[error("{file} is not valid JSON")]
    Json {
        /// The document's path.
        file: String,
        /// The parser's failure.
        #[source]
        source: serde_json::Error,
    },
    /// The resolver document breaks the resolver module's shape.
    #[error("resolver: {what}")]
    Resolver {
        /// What is wrong, naming the part.
        what: String,
    },
    /// An input names a modifier the resolver does not declare.
    #[error("no modifier {name}")]
    UnknownModifier {
        /// The modifier asked for.
        name: String,
    },
    /// An input picks a context a modifier does not have.
    #[error("modifier {modifier} has no context {context}")]
    UnknownContext {
        /// The modifier.
        modifier: String,
        /// The context asked for.
        context: String,
    },
    /// A modifier without a default got no context in the input.
    #[error("modifier {modifier} needs a context")]
    MissingContext {
        /// The modifier.
        modifier: String,
    },
    /// An object holds both `$value` and child tokens or groups.
    #[error("{path} is a token with children")]
    TokenWithChildren {
        /// The token's path.
        path: String,
    },
    /// A token or group name holds a character the format forbids.
    #[error("bad name {path}")]
    BadName {
        /// The path up to the bad name.
        path: String,
    },
    /// A token has no type of its own, from an alias or from a group.
    #[error("{path} has no type")]
    NoType {
        /// The token's path.
        path: String,
    },
    /// A `$type` the format does not define.
    #[error("{path} has an unknown type {ty}")]
    UnknownType {
        /// The token or group path.
        path: String,
        /// The type as written.
        ty: String,
    },
    /// An alias names no token.
    #[error("{path} refers to {target}, which is no token")]
    BadAlias {
        /// The token holding the alias.
        path: String,
        /// The alias target as written.
        target: String,
    },
    /// Aliases that lead back to themselves.
    #[error("{path} is part of an alias cycle")]
    AliasCycle {
        /// A token on the cycle.
        path: String,
    },
    /// A value that does not fit its type.
    #[error("{path}: not a valid {ty}: {why}")]
    BadValue {
        /// The token's path.
        path: String,
        /// The type it should have.
        ty: Type,
        /// What is wrong.
        why: &'static str,
    },
    /// The set lacks what an output needs.
    #[error("cannot emit: {what}")]
    Emit {
        /// What is missing or wrong.
        what: String,
    },
    /// A part of the format this generator does not read.
    #[error("{path}: {what} is not supported")]
    Unsupported {
        /// The token's path.
        path: String,
        /// What it uses.
        what: &'static str,
    },
}
