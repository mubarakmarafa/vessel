#!/bin/sh
# Run from the repository root on the signing Mac, after notarization.
# This writes a local feed. Publishing the ZIP and committing the feed are separate.
set -eu
zip=${1:?Expected a notarized Vessel update ZIP}
tag=${2:?Expected a release tag}
note=${3:?Expected a plain text release note file}
test -s "$note" && test -s "$zip"
asset=$(basename "$zip")
case "$asset" in Vessel-macOS-arm64.zip|Vessel-update-"$(plutil -extract CFBundleVersion raw Info.plist)".zip) ;;
    *) echo "Use the packaged ZIP or name it Vessel-update-<build>.zip." >&2; exit 1;;
esac
case "$tag" in ''|*[!A-Za-z0-9._-]*) echo "Invalid tag" >&2; exit 1;; esac
mkdir -p .build/update
stage=$(mktemp -d .build/update/feed.XXXXXX)
trap 'rm -rf "$stage"' EXIT
. tools/sparkle.sh

ditto -x -k "$zip" "$stage/app"
app="$stage/app/Vessel.app"
plist="$app/Contents/Info.plist"
codesign --verify --deep --strict "$app"
xcrun stapler validate "$app"
spctl --assess --type execute "$app"
read_info() { plutil -extract "$1" raw "$plist"; }
id=$(read_info CFBundleIdentifier)
build=$(read_info CFBundleVersion)
short=$(read_info CFBundleShortVersionString)
min=$(read_info LSMinimumSystemVersion)
test "$build" = "$(plutil -extract CFBundleVersion raw Info.plist)" || {
    echo "The archive is from a different build." >&2
    exit 1
}
if test -s docs/updates.xml; then
    previous=$(xmllint --nonet --xpath 'string(/rss/channel/item[1]/*[local-name()="version"])' docs/updates.xml)
    test "$build" -gt "$previous" || {
        echo "Increase CFBundleVersion before signing a new update (current feed is $previous)." >&2
        exit 1
    }
fi
test "$id" = com.mubarakmarafa.vessel
test "$(read_info SUFeedURL)" = "https://raw.githubusercontent.com/mubarakmarafa/vessel/main/docs/updates.xml"
test "$(read_info SURequireSignedFeed)" = true
test "$(read_info SURequireFeedBundleIdentifier)" = true
test "$(read_info SUVerifyUpdateBeforeExtraction)" = true
test "$(read_info SUEnableAutomaticChecks)" = true
test "$(read_info SUEnableSystemProfiling)" = false
test "$(read_info SUAllowsAutomaticUpdates)" = false
test -x "$app/Contents/Frameworks/Sparkle.framework/Versions/B/Autoupdate"
test -x "$app/Contents/Frameworks/Sparkle.framework/Versions/B/Updater.app/Contents/MacOS/Updater"
account=com.mubarakmarafa.vessel.sparkle
public=$(cat tools/updates.pub)
test "$("$stage/bin/generate_keys" --account "$account" -p)" = "$public"
test "$(read_info SUPublicEDKey)" = "$public"
sign() {
    if test -n "${SPARKLE_ED_KEY_FILE:-}"; then
        "$stage/bin/sign_update" -f "$SPARKLE_ED_KEY_FILE" "$@"
    else
        "$stage/bin/sign_update" --account "$account" "$@"
    fi
}

signature=$(sign -p "$zip")
sign --verify "$zip" "$signature"
size=$(stat -f %z "$zip")
case "$tag" in
    *-preview.*) title="Vessel Preview ${tag##*.}";;
    *) title="Vessel $tag";;
esac
text=$(sed -e 's/\&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g' "$note")
url="https://github.com/mubarakmarafa/vessel/releases/download/$tag/$asset"
xml="$stage/updates.xml"
cat > "$xml" <<EOF
<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:sparkle="http://www.andymatuschak.org/xml-namespaces/sparkle">
  <channel>
    <title>Vessel</title>
    <sparkle:bundleIdentifier>$id</sparkle:bundleIdentifier>
    <item>
      <title>$title</title>
      <sparkle:version>$build</sparkle:version>
      <sparkle:shortVersionString>$short</sparkle:shortVersionString>
      <sparkle:minimumSystemVersion>$min</sparkle:minimumSystemVersion>
      <description sparkle:format="plain-text">$text</description>
      <enclosure url="$url" type="application/octet-stream" length="$size" sparkle:edSignature="$signature" />
    </item>
  </channel>
</rss>
EOF
xmllint --noout "$xml"
sign "$xml"
sign --verify "$xml"
mv "$xml" docs/updates.xml
echo "Verified the archive and feed for build $build."
