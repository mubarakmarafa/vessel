#!/bin/sh
# Publish just the interactive site. GitHub Pages still serves the full docs tree.
set -eu
cd "$(dirname "$0")/.."

sh tools/site-boards.sh --check
node tools/site-patches.mjs --check
node tools/site-checkout.mjs --check

out=.build/site
rm -rf "$out"
mkdir -p "$out/stage" "$out/play" "$out/boards"
cp docs/index.html docs/favicon.png docs/fold.svg docs/built-with-blood.svg \
   docs/gallery.css docs/playground.css docs/gallery.js docs/playground.js \
   docs/water.js docs/midi.js docs/track.js "$out/"
cp docs/stage/*.webp docs/stage/*.mp4 docs/stage/night-swim-card.jpg docs/stage/undertow.mp3 "$out/stage/"
for group in boards play; do
    cp docs/"$group"/*.mp4 docs/"$group"/*.vessel docs/"$group"/*.webp "$out/$group/"
done
