# What design/icons/build.py runs with: fonts and the shapes of outlines.
pkgs: pkgs.python3.withPackages (python: [ python.fonttools python.skia-pathops ])
