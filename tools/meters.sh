#!/bin/sh
# Blood 0.0.26 grants machine capabilities only at main. Give the login
# item its own root so it doesn't link the editor, graph engine or CLI.
set -eu
cd "$(dirname "$0")/.."
test "$#" -eq 1 || { echo "usage: tools/meters.sh output-path" >&2; exit 2; }
mkdir -p .build "$(dirname "$1")"
stage=$(mktemp -d .build/meters.XXXXXX)
trap 'rm -rf "$stage"' EXIT
cp ./*.blood package.lock "$stage/"
cp tools/meters-main.blood.in "$stage/main.blood"
(cd "$stage" && blood build --offline -o VesselMeters)
cp "$stage/VesselMeters" "$1"
