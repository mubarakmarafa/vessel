#!/bin/bash
# Build a clean master or regenerate the files served from docs/.
set -euo pipefail
cd "$(dirname "$0")/../.."
target=${1:-all}
case "$target" in
  film|master|hero|all) ;;
  *) echo "Use film, master, hero or all" >&2; exit 2 ;;
esac
for tool in blood ffmpeg ffprobe; do command -v "$tool" >/dev/null; done
if [[ "$target" == all || "$target" == hero ]]; then command -v cwebp >/dev/null; fi

bash tools/launch/build.sh
frames=.build/launch/frames
stage=$(mktemp -d .build/launch/render.XXXXXX)
trap 'rm -rf "$stage"' EXIT
fps=60
width=2048

take() {
  echo "Rendering $2 ($3 frames)" >&2
  "$frames" "$1" "$2" "$width" "$fps" 0 "$3" bgra "$3" || exit $?
}

# The two cable gestures and camera stops are in frames.blood.in.
timeline() {
  take Iris connect 642
  take Keystroke typing 132
  take Orrery cpu 132
  take Prism json 132
  take Beacon agents 198
  take "$PWD/examples/Cardinal.vessel" closing 204
}

encode() {
  local size="$1" quality="$2" file="$3"
  shift 3
  ffmpeg -nostdin -v error -f rawvideo -pixel_format bgra -video_size "${width}x$((width*5/8))" -framerate "$fps" -i pipe:0 \
    -vf "scale=$size:$(( $size*5/8 )):flags=lanczos:out_color_matrix=bt709,format=yuv420p" \
    -an -c:v libx264 -pix_fmt yuv420p -crf "$quality" "$@" -threads 5 -preset slow -g 120 \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -y "$stage/$file"
}

verify() {
  local actual
  actual=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$stage/$1")
  [[ "$actual" == "$2" ]] || { echo "Expected $2 frames, got $actual" >&2; exit 1; }
}

if [[ "$target" == film || "$target" == all ]]; then
  timeline | encode 1728 20 launch.mp4 -maxrate 11M -bufsize 12M
  # Keep the completed mix when re-rendering the picture. The public
  # movie carries the stereo track so the image build needs no audio tools
  # or raw sound assets. Set VESSEL_MIX=off for a silent web version.
  mix=${VESSEL_MIX-docs/launch.mp4}
  if [[ "$mix" != off && -s "$mix" ]] &&
     [[ $(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "$mix") == aac ]]; then
    ffmpeg -nostdin -v error -i "$stage/launch.mp4" -i "$mix" -map 0:v:0 -map 1:a:0 \
      -c copy -t 24 -metadata title='Vessel — The everything visualizer' -movflags +faststart -y "$stage/scored.mp4"
    mv "$stage/scored.mp4" "$stage/launch.mp4"
  fi
  verify launch.mp4 1440
  "$frames" "$PWD/examples/Cardinal.vessel" closing "$width" "$fps" 94 1 png 204 | \
    ffmpeg -nostdin -v error -i pipe:0 -frames:v 1 -vf "crop=2048:1076:0:0,scale=1440:756:flags=lanczos" -q:v 2 -y "$stage/card.jpg"
  mv "$stage/launch.mp4" "$stage/card.jpg" docs/
elif [[ "$target" == master ]]; then
  timeline | encode 2048 12 master.mp4
  verify master.mp4 1440
  mv "$stage/master.mp4" .build/launch/Vessel-master.mp4
fi

if [[ "$target" == all || "$target" == hero ]]; then
  width=1728
  take "$PWD/examples/Torque.vessel" art 480 | encode 1440 20 torque.mp4
  verify torque.mp4 480
  "$frames" "$PWD/examples/Torque.vessel" art "$width" "$fps" 0 1 png | cwebp -quiet -q 94 -m 6 -o "$stage/torque.webp" -- -
  mv "$stage/torque.mp4" "$stage/torque.webp" docs/
fi
