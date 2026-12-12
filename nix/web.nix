# The nix side of a harness web package, shared by the repos that have one (roselle's flake output `lib.web`): its pnpm
# store and its `check` script run in the sandbox.
{
  # The pnpm store of the workspace at `root`, whose packages are the folders `packages` under it: a fixed-output
  # derivation over the manifests and the lockfile alone. A workspace that takes a package from beside it
  # (`file:../config`) names its folder `workspace` under a wider `root`, and the manifests outside it in `files`.
  # After a dependency change set `hash` to "" and take the one the failed build prints.
  pnpmDeps = { pkgs, pname, root, workspace ? null, packages ? [ ], files ? [ ], hash }:
    let
      dir = if workspace == null then root else root + "/${workspace}";
    in
    pkgs.fetchPnpmDeps ({
      inherit pname hash;
      version = "0";
      src = pkgs.lib.fileset.toSource {
        inherit root;
        fileset = pkgs.lib.fileset.unions (
          [ (dir + "/package.json") (dir + "/pnpm-lock.yaml") (dir + "/pnpm-workspace.yaml") ]
          ++ map (package: dir + "/${package}/package.json") packages
          ++ files
        );
      };
      fetcherVersion = 5;
    } // pkgs.lib.optionalAttrs (workspace != null) { sourceRoot = "source/${workspace}"; });

  # The package's `check` script (`pnpm --dir <dir> run check`) over `src`, the workspace at `pnpmRoot` installed
  # from `pnpmDeps`.
  check = { pkgs, pname, src, pnpmDeps, pnpmRoot, dir ? pnpmRoot }:
    pkgs.stdenv.mkDerivation {
      inherit pname src pnpmDeps pnpmRoot;
      version = "0";
      nativeBuildInputs = [ pkgs.nodejs pkgs.pnpm pkgs.pnpmConfigHook ];
      buildPhase = ''
        runHook preBuild
        export HOME=$TMPDIR STORYBOOK_DISABLE_TELEMETRY=1
        pnpm --dir ${dir} run check
        runHook postBuild
      '';
      installPhase = "touch $out";
    };
}
