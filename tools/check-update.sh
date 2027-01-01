#!/bin/sh
# Compare the anonymous GitHub download with the exact archive already
# signed by appcast.sh. This check needs no signing identity or GitHub token.
set -eu
zip=${1:?Expected the signed Vessel update ZIP}
feed=docs/updates.xml
test -s "$zip" && test -s "$feed"
case "${2:-}" in ''|--live) ;; *) echo "Expected --live or no second argument" >&2; exit 1;; esac
scratch=$(mktemp -d "${TMPDIR:-/tmp}/vessel-update.XXXXXX")
trap 'rm -rf "$scratch"' EXIT
read_xml() { xmllint --nonet --xpath "string(/rss/channel/item[1]/$1)" "$feed"; }
build=$(read_xml '*[local-name()="version"]')
size=$(read_xml 'enclosure/@length')
url=$(read_xml 'enclosure/@url')
asset=${url##*/}
case "$asset" in Vessel-macOS-arm64.zip|Vessel-update-"$build".zip) ;;
    *) echo "Unexpected update archive in feed" >&2; exit 1;;
esac
base=https://github.com/mubarakmarafa/vessel/releases/download
tag=${url#"$base/"}
tag=${tag%"/$asset"}
case "$tag" in ''|*[!A-Za-z0-9._-]*) echo "Invalid release URL" >&2; exit 1;; esac
test "$url" = "$base/$tag/$asset"
test "$build" = "$(plutil -extract CFBundleVersion raw Info.plist)"
test "$size" = "$(stat -f %z "$zip")"
test -n "$(read_xml 'enclosure/@*[local-name()="edSignature"]')"
fetch() {
    curl -fsSL --proto '=https' --proto-redir '=https' --max-time 120 --retry 3 "$@"
}
fetch "$url" -o "$scratch/$asset"
cmp "$zip" "$scratch/$asset"
fetch "$url.sha256" -o "$scratch/checksum"
(cd "$scratch" && shasum -a 256 "$asset") > "$scratch/expected"
cmp "$scratch/checksum" "$scratch/expected"
if test "${2:-}" = --live; then
    # GitHub can cache the default curl response and the compressed one
    # delivered to the app independently. Check both without a cache buster.
    live=https://raw.githubusercontent.com/mubarakmarafa/vessel/main/docs/updates.xml
    for encoding in identity gzip; do
        fetch --compressed -H "Accept-Encoding: $encoding" "$live" -o "$scratch/live"
        if ! cmp -s "$feed" "$scratch/live"; then
            echo "The live feed ($encoding) differs from the signed file for $tag. Check the pushed feed and retry after the cache refreshes." >&2
            exit 1
        fi
    done
    echo "The plain and compressed live feeds match the signed file."
fi
echo "Verified $tag (build $build, $size bytes)."
