# The components of a desktop app drawn with GPUI (design/gpui), a workspace of its own: its format, clippy with every
# target and the tests that need no picture. `cargo test` in `nix develop .#gpui` also draws every component, which needs a
# graphics driver the sandbox has not.
{ pkgs, toolchain, name, src, lockFile }:
let
  rustPlatform = pkgs.makeRustPlatform { cargo = toolchain; rustc = toolchain; };
in
pkgs.stdenv.mkDerivation {
  name = "${name}-check-gpui";
  inherit src;
  cargoRoot = "design/gpui";
  cargoDeps = rustPlatform.importCargoLock { inherit lockFile; };
  nativeBuildInputs = [ toolchain rustPlatform.cargoSetupHook pkgs.pkg-config pkgs.cmake ];
  buildInputs = import ./gpui-libs.nix pkgs;
  dontConfigure = true;
  dontUseCmakeConfigure = true;
  buildPhase = ''
    runHook preBuild
    export HOME=$TMPDIR CARGO_TARGET_DIR=$TMPDIR/target
    cd design/gpui
    cargo fmt --check
    cargo clippy --offline --all-targets -- -D warnings
    cargo test --offline --lib
    runHook postBuild
  '';
  installPhase = "mkdir -p $out";
}
