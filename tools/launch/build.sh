#!/bin/bash
# Build the same Blood module with a fixed clock and a headless window.
# This changes only the entry point. No UI or renderer source is patched.
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p .build/launch
work=$(mktemp -d .build/launch/source.XXXXXX)
trap 'rm -rf "$work"' EXIT
for source in *.blood; do
  case "$source" in main.blood|*_tests.blood) continue ;; esac
  cp "$source" "$work/"
done
cp package.lock blood-lint.json "$work/"
cp tools/launch/frames.blood.in "$work/main.blood"
(cd "$work" && blood build -o ../frames)
