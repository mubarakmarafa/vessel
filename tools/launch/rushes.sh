#!/bin/bash
# Render isolated moving artwork for the title sequence. No editor labels,
# no samples from the user's system and no recording of a live performance.
set -euo pipefail
cd "$(dirname "$0")/../.."
if [ "$#" -eq 0 ]; then
  set -- Iris Vellum Cardinal Alpenglow Torque Loom Spectrum Keystroke Nebula Topograph
fi
example_path() {
  local name=$1
  [[ "$name" != */* ]] || return 1
  local file="$PWD/examples/$name.vessel"
  if [[ ! -f "$file" ]]; then file="$PWD/examples/archive/$name.vessel"; fi
  [[ -f "$file" ]] || return 1
  printf '%s' "$file"
}
for name in "$@"; do
  if ! example_path "$name" >/dev/null; then
    echo "Unknown gallery example: $name" >&2
    exit 2
  fi
done
bash tools/launch/build.sh
dest=${VESSEL_RUSHES:-.build/trailer/rushes}
mkdir -p "$dest"
for name in "$@"; do
  echo "Rendering $name"
  .build/launch/frames "$(example_path "$name")" plate 1728 60 0 480 bgra 480 |
    ffmpeg -nostdin -loglevel error -f rawvideo -pixel_format bgra -video_size 1728x1080 -framerate 60 -i pipe:0 \
      -vf "scale=1728:1080:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -crf 13 -preset fast -g 60 -an \
      -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -y "$dest/$name.part.mp4"
  frames=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$dest/$name.part.mp4")
  test "$frames" = "480"
  mv "$dest/$name.part.mp4" "$dest/$name.mp4"
done
