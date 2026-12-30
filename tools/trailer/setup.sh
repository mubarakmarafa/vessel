#!/bin/bash
# Put the packages and the Stageshow kit in .build. Nothing lands in a tracked path.
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p .build/trailer/app .build/direction
cp tools/trailer/package.json tools/trailer/package-lock.json .build/trailer/app/
(cd .build/trailer/app && npm ci --no-audit --no-fund)
kit="${STAGESHOW:-.build/direction/.agents/skills/stageshow}"
test -f "$kit/kit/index.ts" || (cd .build/direction && npx -y skills add benjitaylor/skills --skill stageshow)
for n in Iris Vellum Alpenglow Keystroke Loom Torque Spectrum Nebula; do
  test -f ".build/trailer/rushes/$n.mp4" || { echo "Missing rush: $n. Run tools/launch/rushes.sh"; exit 1; }
done
echo "Ready. node tools/trailer/render.mjs film"
