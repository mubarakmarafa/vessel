#!/bin/bash
# Attach a stereo mix to the trailer or its 30-second cut.
# Writes under .build by default and never changes the public trailer in place.
set -euo pipefail
cd "$(dirname "$0")/../.."
picture=${1:-.build/trailer/Vessel-picture.mp4}
mix=${2:-docs/trailer.mp4}
out=${3:-.build/trailer/Vessel-trailer.mp4}
test -f "$picture" && test -f "$mix" || {
  echo "Usage: bash tools/launch/finish.sh <picture.mp4> <mix.wav or film.mp4> <output.mp4>" >&2
  exit 1
}

probe() {
  ffprobe -v error -select_streams "$2" -show_entries "stream=$3" -of default=nw=1:nk=1 "$1"
}
frames=$(probe "$picture" v:0 nb_frames)
case "$frames" in
  1800) duration=30.000000 ;;
  1840) duration=30.666667 ;;
  *) echo "Expected the 1,840-frame trailer or its 1,800-frame cut." >&2; exit 1 ;;
esac
check_picture() {
  test "$(probe "$1" v:0 width)" = 1920 &&
    test "$(probe "$1" v:0 height)" = 1080 &&
    test "$(probe "$1" v:0 avg_frame_rate)" = 60/1 &&
    test "$(probe "$1" v:0 nb_frames)" = "$frames" &&
    test "$(probe "$1" v:0 duration)" = "$duration"
}
check_sound() {
  # Allow one AAC packet of encoder padding.
  probe "$1" a:0 duration | awk -v d="$duration" '$1>=d-0.001 && $1<=d+0.022 {valid=1} END {exit !valid}'
}
if ! check_picture "$picture"; then
  echo "Expected 1920 × 1080 video at a constant 60 fps." >&2
  exit 1
fi
if ! check_sound "$mix"; then
  echo "The audio must span the same $duration seconds as the picture." >&2
  exit 1
fi
if [[ "$mix" -ef "$out" || "$picture" -ef "$out" ]]; then
  echo "Choose a separate output file." >&2
  exit 1
fi

# Avoid a lossy round trip when reusing an approved AAC mix.
audio=(-c:a aac -ar 48000 -b:a 256k -ac 2)
if [ "$(probe "$mix" a:0 codec_name)" = aac ]; then audio=(-c:a copy); fi
mkdir -p "$(dirname "$out")"
work=$(mktemp -d "$(dirname "$out")/.mux.XXXXXX")
trap 'rm -rf "$work"' EXIT
ffmpeg -nostdin -hide_banner -loglevel error -i "$picture" -i "$mix" \
  -map 0:v:0 -map 1:a:0 -map_metadata -1 -map_chapters -1 \
  -c:v copy "${audio[@]}" -t "$duration" -movflags +faststart \
  -metadata title="Vessel — The everything visualizer" \
  -metadata comment="Built with Blood. https://github.com/mubarakmarafa/vessel" \
  "$work/film.mp4"
check_picture "$work/film.mp4"
check_sound "$work/film.mp4"
test "$(probe "$work/film.mp4" a:0 codec_name)" = aac
mv "$work/film.mp4" "$out"
echo "$out"
