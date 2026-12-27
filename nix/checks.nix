# The gate (`nix flake check`): fmt, clippy (pedantic, -D warnings), doc (rustdoc -D warnings), tests (with the
# snapshots), the ast-grep rules, taplo (TOML format), cargo-deny (licences, advisories, bans, sources) and the names
# check, each a sandboxed derivation over the repo's files. Dependencies are vendored from Cargo.lock (git ones at
# the commit the lock pins); the advisory database is the flake input `advisory-db`, so every check runs offline.
{ pkgs, toolchain, advisory-db, name }:
let
  inherit (pkgs) lib;
  web = import ./web.nix;
  rustPlatform = pkgs.makeRustPlatform { cargo = toolchain; rustc = toolchain; };
  root = ../.;
  src = lib.fileset.toSource {
    inherit root;
    fileset = lib.fileset.unions [
      ../Cargo.toml
      ../Cargo.lock
      ../rustfmt.toml
      ../clippy.toml
      ../deny.toml
      ../taplo.toml
      ../rust-toolchain.toml
      ../crates
      ../design/tokens
      ../design/design-system/tokens.json
      ../design/design-system/tokens.css
      ../design/flutter/tokens
      ../design/flutter/ui/pubspec.yaml
      ../docs/tokens.html
    ];
  };
  cargoDeps = rustPlatform.importCargoLock { lockFile = ../Cargo.lock; allowBuiltinFetchGit = true; };
  check = what: extra: script: pkgs.stdenv.mkDerivation {
    name = "${name}-check-${what}";
    inherit src cargoDeps;
    nativeBuildInputs = [ toolchain rustPlatform.cargoSetupHook ] ++ (extra.inputs or [ ]);
    dontConfigure = true;
    buildPhase = ''
      runHook preBuild
      set -o pipefail
      export HOME=$TMPDIR CARGO_TARGET_DIR=$TMPDIR/target
      ${script}
      runHook postBuild
    '';
    installPhase = "mkdir -p $out";
  };
in
{
  fmt = check "fmt" { } "cargo fmt --all --check";

  clippy = check "clippy" { } "cargo clippy --offline --workspace --all-targets --all-features -- -D warnings";

  doc = check "doc" { } ''
    RUSTDOCFLAGS="-D warnings" cargo doc --offline --no-deps --workspace
  '';

  test = check "test" { } "cargo test --offline --workspace --all-features";

  # the rules of lint/ast-grep (sgconfig.yml) over crates/, after their own tests
  astgrep = pkgs.runCommand "${name}-check-astgrep"
    {
      nativeBuildInputs = [ pkgs.ast-grep ];
      src = lib.fileset.toSource {
        inherit root;
        fileset = lib.fileset.unions [ ../sgconfig.yml ../lint ../crates ];
      };
    } ''
    cd $src
    ast-grep test --skip-snapshot-tests
    ast-grep scan
    touch $out
  '';

  taplo = pkgs.runCommand "${name}-check-taplo" { nativeBuildInputs = [ pkgs.taplo ]; } ''
    cd ${src}
    taplo fmt --check
    taplo fmt --check - < ${../design/gpui/Cargo.toml}
    touch $out
  '';

  # a shared crate names no application: no NYXORA crate, command or variable in code, tests or snapshots
  names = pkgs.runCommand "${name}-check-names" { } ''
    if grep -rnIiE 'nyxora|\bnyx\b|NYX_' ${../crates} ${../design/tokens} ${../design/ui/src} ${../design/ui/package.json} ${../design/tooling/lint} ${../design/storybook/src} ${../design/storybook/.storybook} ${../design/tooling/workshop} ${../design/flutter/tokens/lib} ${../design/flutter/ui/lib} ${../design/flutter/ui/test} ${../design/flutter/workshop/lib} ${../design/flutter/workshop/test} ${../design/gpui/src} ${../design/gpui/tests}; then
      echo "a shared crate names an application (above)"
      exit 1
    fi
    touch $out
  '';

  # the web UI primitives (design/ui): their type check against the peer versions in the package's lockfile. The pnpm
  # store is a fixed-output derivation over the lockfile alone; after a dependency change, set its hash to "" and
  # take the one the failed build prints.
  web-ui = pkgs.stdenv.mkDerivation (finalAttrs: {
    pname = "${name}-check-web-ui";
    version = "0";
    src = lib.fileset.toSource {
      inherit root;
      fileset = lib.fileset.unions [ ../design/ui/package.json ../design/ui/pnpm-lock.yaml ../design/ui/tsconfig.json ../design/ui/src ../design/ui/test ../design/tokens/theme.css ];
    };
    pnpmRoot = "design/ui";
    pnpmDeps = pkgs.fetchPnpmDeps {
      inherit (finalAttrs) pname version;
      src = lib.fileset.toSource {
        root = ../design/ui;
        fileset = lib.fileset.unions [ ../design/ui/package.json ../design/ui/pnpm-lock.yaml ];
      };
      fetcherVersion = 5;
      hash = "sha256-9maVMu8QgwoMlkC8l/3o76MsrtJ8O1DzJxuyMvFrjbw=";
    };
    nativeBuildInputs = [ pkgs.nodejs pkgs.pnpm pkgs.pnpmConfigHook ];
    buildPhase = ''
      runHook preBuild
      pnpm --dir design/ui run typecheck
      pnpm --dir design/ui run test
      runHook postBuild
    '';
    installPhase = "touch $out";
  });

  # the design workshop (design/storybook): its check (type check, the shared-setup check and the static build over the
  # linked design/ui and design/tokens), a story for every component and the design system's components built afresh
  web-storybook = web.check {
    inherit pkgs;
    pname = "${name}-check-web-storybook";
    src = lib.fileset.toSource {
      inherit root;
      fileset = lib.fileset.unions [
        ../design/storybook/package.json
        ../design/storybook/pnpm-lock.yaml
        ../design/storybook/pnpm-workspace.yaml
        ../design/storybook/tsconfig.json
        ../design/storybook/vite.config.ts
        ../design/storybook/.storybook
        ../design/storybook/src
        ../design/storybook/scripts
        ../design/storybook/a11y-allowed.json
        ../design/tooling/config
        ../design/tooling/workshop
        ../design/ui/package.json
        ../design/ui/src
        ../design/tokens
        ../design/design-system
        ../crates/am-tokens-gen/fonts.json
      ];
    };
    pnpmRoot = "design/storybook";
    pnpmDeps = web.pnpmDeps {
      inherit pkgs;
      pname = "${name}-web-storybook";
      root = ../design;
      workspace = "storybook";
      files = [ ../design/tooling/config/package.json ];
      hash = "sha256-66b2WIyAQhOgFrXzFJ2pTpYXt9bry7P+oNJ6z4l3W6M=";
    };
  };

  # the shared web setup (design/tooling/config): its tests (the setup rules, the colour rule, the app config)
  web-config = web.check {
    inherit pkgs;
    pname = "${name}-check-web-config";
    src = lib.fileset.toSource { inherit root; fileset = ../design/tooling/config; };
    pnpmRoot = "design/tooling/config";
    pnpmDeps = web.pnpmDeps {
      inherit pkgs;
      pname = "${name}-web-config";
      root = ../design/tooling/config;
      hash = "sha256-Ijz8poGZ/tzg7dI77MEY3u3xr88MJwer/MkUWcSjqx4=";
    };
  };

  # the web lint (design/tooling/lint): its own tests, then its rules over the sources of the web packages; the token pages of
  # the workshop show primitives on purpose and stay out of it
  web-lint = pkgs.runCommand "${name}-check-web-lint" { nativeBuildInputs = [ pkgs.nodejs ]; } ''
    cd ${lib.fileset.toSource {
      inherit root;
      fileset = lib.fileset.unions [
        ../design/tooling/lint
        ../design/ui/src
        ../design/tooling/sample/src
        ../design/storybook/.storybook
        ../design/storybook/src/components
        ../design/tooling/workshop/src
      ];
    }}
    node --test design/tooling/lint/lint.test.mjs
    node design/tooling/lint/lint.mjs design/ui/src design/tooling/sample/src design/storybook/.storybook design/storybook/src/components design/tooling/workshop/src
    touch $out
  '';

  # the icons (design/icons): what every platform has is what the lines give
  icons = pkgs.runCommand "${name}-check-icons" { nativeBuildInputs = [ (import ./icons.nix pkgs) ]; } ''
    cd ${lib.fileset.toSource {
      inherit root;
      fileset = lib.fileset.unions [
        ../design/icons
        ../design/ui/src/shared/icons.tsx
        ../design/flutter/ui/lib/src/icons.g.dart
        ../design/flutter/ui/fonts/AlliedIcons.ttf
        ../design/gpui/src/icon_drawings.rs
      ];
    }}
    PYTHONDONTWRITEBYTECODE=1 python3 design/icons/build.py --check
    touch $out
  '';

  # the Flutter packages (design/flutter)
  flutter = import ./flutter.nix {
    inherit pkgs name;
    src = lib.fileset.toSource { inherit root; fileset = ../design/flutter; };
  };

  # the components of a desktop app drawn with GPUI (design/gpui)
  gpui = import ./gpui.nix {
    inherit pkgs toolchain name;
    lockFile = ../design/gpui/Cargo.lock;
    src = lib.fileset.toSource {
      inherit root;
      fileset = lib.fileset.unions [
        ../Cargo.toml
        ../Cargo.lock
        ../rustfmt.toml
        ../clippy.toml
        ../rust-toolchain.toml
        ../crates
        ../design/gpui/Cargo.toml
        ../design/gpui/Cargo.lock
        ../design/gpui/src
        ../design/gpui/tests
        ../design/gpui/fonts
      ];
    };
  };

  # cargo-deny reads its database from $CARGO_HOME/advisory-dbs/<name derived from the db URL> and wants a git repo
  # there (it reads HEAD's date): the flake input becomes a one-commit repo dated by its lastModified
  deny = check "deny" { inputs = [ pkgs.cargo-deny pkgs.git ]; } ''
    export CARGO_HOME=$TMPDIR/cargo-home
    db=$CARGO_HOME/advisory-dbs/advisory-db-3157b0e258782691
    mkdir -p "$db"
    cp -r ${advisory-db}/. "$db"
    chmod -R u+w "$db"
    export GIT_AUTHOR_DATE=@${toString advisory-db.lastModified} GIT_COMMITTER_DATE=@${toString advisory-db.lastModified}
    git -C "$db" init -q
    git -C "$db" add -A
    git -C "$db" -c user.name=nix -c user.email=nix@localhost commit -q -m "advisory-db ${advisory-db.shortRev or "pinned"}"
    cargo deny --offline check
  '';
}