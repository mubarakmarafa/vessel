#!/bin/bash
# Stageshow's film.mjs starts Chrome without a GPU. Give it this as CHROME_PATH.
bin="$(ls -d "$HOME"/Library/Caches/ms-playwright/chromium-[0-9]*/chrome-mac-arm64/*.app/Contents/MacOS/* | tail -1)"
exec "${TRAILER_CHROME:-$bin}" "$@" --use-angle=metal --enable-gpu --ignore-gpu-blocklist
