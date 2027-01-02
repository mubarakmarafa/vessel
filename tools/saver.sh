#!/bin/sh
# Build the optional ScreenSaverView plug-in. No installer or settings writes.
set -eu
cd "$(dirname "$0")/.."
mkdir -p .build/lockscreen
stage=$(mktemp -d .build/lockscreen/build.XXXXXX)
trap 'rm -rf "$stage"' EXIT
if test "$#" -ge 2 && test "$1" = --test; then
    shift
    for module do codesign --verify --strict "$module"; done
    xcrun clang -fobjc-arc -framework AppKit -framework ScreenSaver tools/saver_test.m -o "$stage/host"
    "$stage/host" "$@"
    exit
fi
if test "$#" -ne 2 || test "$1" != --engine; then
    echo "usage: tools/saver.sh --engine .build/lockscreen/VesselSaver | --test Name.saver [...]" >&2
    exit 2
fi
output=$2
mkdir -p "$(dirname "$output")"

# Blood 0.0.26 refuses to archive framework flags. Also, the ui package
# normally links desktop NSWindow classes even into a headless library.
# Use the same pinned types in a temporary workspace without ui's native
# host. Leave both the app manifest and the package cache untouched.
mkdir "$stage/vessel"
cp package.lock "$stage/"
cp ./*.blood "$stage/vessel/"
{
    echo 'Workspace { members: ["vessel","ui"]'
    sed -n '/^    grants:/,/^    ]/p; /^    toolchain:/p' package.blood
    echo '}'
} > "$stage/workspace.blood"
sed -e '/^    grants:/,/^    ]/d' -e '/^    toolchain:/d' -e '/macos: Link/d' \
    -e '/Dep { name: "ui",/s/source: .Blood, allow_ffi: true, allow_callbacks: .*/source: .Path { path: "..\/ui" }, allow_ffi: true }/' \
    package.blood > "$stage/vessel/package.blood"
cached_package() {
    blood pkg info "$1" | sed -n 's/^  cached: //p'
}
cp -R "$(cached_package ui)" "$stage/ui"
for part in authority doc handoff render_plan tokens; do
    cp -R "$(cached_package "ui.$part")" "$stage/ui/$part"
    rm -f "$stage/ui/$part/package.blood"
done
sed -i '' -e '/macos: Link {/,/^        }/d' -e '/test_deps:/d' -e '/Dep { name: "ui\./d' \
    -e 's/Dep { name: "\([^"]*\)" }/Dep { name: "\1", source: .Blood }/g' "$stage/ui/package.blood"

(
    cd "$stage"
    blood pkg lock --offline
    blood build vessel --offline --emit staticlib --emit-header saver.h --rt-prefix vessel_saver_rt -o saver.a
)
# Keep the three referenced render calls local. Strip unused desktop
# callbacks and link only the frameworks required by this host.
xcrun clang -arch arm64 -mmacosx-version-min=15.0 -bundle -O2 -I"$stage" \
    -Wl,-dead_strip -Wl,-no_exported_symbols -framework ScreenSaver -framework AppKit \
    -framework Metal -framework CoreFoundation -framework CoreGraphics -framework IOKit \
    tools/saver.m "$stage/saver.a" -o "$stage/VesselSaver"
# Catch accidental linkage of the editor, device or network host.
nm -u "$stage/VesselSaver" > "$stage/imports"
if grep -E '^_(Audio|MIDI|CGEvent|socket|connect|nw_|OBJC_CLASS_\$_(AVCapture|NSEvent|NSURLConnection|NSURLSession|NSWindow))' "$stage/imports" >&2; then
    echo "Unexpected live input or window API in the screen saver" >&2
    exit 1
fi
mv "$stage/VesselSaver" "$output"
