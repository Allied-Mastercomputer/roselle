# The Flutter packages (design/flutter) checked offline: format, analysis, tests and the pictures of the workshop. The
# hosted packages come one by one from the archives the pubspec.lock files name, each by the hash written there, so a
# dependency change needs nothing here.
{ pkgs, name, src }:
let
  inherit (pkgs) lib;

  # every hosted package of a lock file: its name, version and hash
  hosted = lock:
    let
      entry = "name: \"?([^\"\n]+)\"?\n      sha256: \"?([0-9a-f]+)\"?\n      url: \"https://pub.dev\"\n    source: hosted\n    version: \"([^\"]+)\"";
      parts = builtins.filter builtins.isList (builtins.split entry (builtins.readFile lock));
    in
    map (p: { pname = builtins.elemAt p 0; sha256 = builtins.elemAt p 1; version = builtins.elemAt p 2; }) parts;

  packages = lib.unique (lib.concatMap hosted [
    ../design/flutter/tokens/pubspec.lock
    ../design/flutter/ui/pubspec.lock
    ../design/flutter/workshop/pubspec.lock
  ]);

  # a pub cache with those packages in the layout pub itself makes
  cache = pkgs.runCommand "${name}-pub-cache" { } (''
    mkdir -p $out/hosted/pub.dev $out/hosted-hashes/pub.dev
  '' + lib.concatMapStrings
    (p:
      let
        archive = pkgs.fetchurl {
          url = "https://pub.dev/api/archives/${p.pname}-${p.version}.tar.gz";
          inherit (p) sha256;
        };
      in
      ''
        mkdir "$out/hosted/pub.dev/${p.pname}-${p.version}"
        tar -xzf ${archive} -C "$out/hosted/pub.dev/${p.pname}-${p.version}"
        printf %s ${p.sha256} > "$out/hosted-hashes/pub.dev/${p.pname}-${p.version}.sha256"
      '')
    packages);
in
pkgs.runCommand "${name}-check-flutter" { nativeBuildInputs = [ pkgs.flutter ]; } ''
  export HOME=$TMPDIR/home PUB_CACHE=$TMPDIR/pub-cache CI=true
  mkdir -p $HOME
  cp -r ${cache} $PUB_CACHE
  cp -r ${src}/design/flutter $TMPDIR/flutter
  chmod -R u+w $PUB_CACHE $TMPDIR/flutter
  for package in tokens ui workshop; do
    cd $TMPDIR/flutter/$package
    flutter --no-version-check pub get --offline --enforce-lockfile
    dart format --output=none --set-exit-if-changed .
    flutter --no-version-check analyze --no-pub
    if [ -d test ]; then
      flutter --no-version-check test --no-pub
    fi
  done
  touch $out
''
