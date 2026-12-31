#!/bin/sh
# Distribution builds only. The editor loads its own signed framework via
# NSBundle. Nothing is installed globally or needed by a source checkout.
set -eu
app=${1:?Pass the newly built app}
identity=${2:?Pass a signing identity}
plist="$app/Contents/Info.plist"
framework="$app/Contents/Frameworks/Sparkle.framework"
test -s "$plist" && test -f "$app/Contents/MacOS/vessel" && test ! -e "$framework" || exit 1
mkdir -p .build/update
stage=$(mktemp -d .build/update/embed.XXXXXX)
trap 'rm -rf "$stage"' EXIT
. tools/sparkle.sh
# Install just the native runtime. Vessel isn't sandboxed and doesn't enable
# Sparkle's optional XPC services. Re-sign from the inside out.
mkdir -p "$app/Contents/Frameworks"
ditto --arch arm64 --norsrc --noextattr --noacl "$stage/Sparkle.framework" "$framework"
cp "$stage/LICENSE" "$app/Contents/Resources/Sparkle-LICENSE.txt"
runtime="$framework/Versions/B"
for item in Headers Modules PrivateHeaders XPCServices; do
    rm -f "$framework/$item"
    rm -rf "$runtime/$item"
done
sign() {
    if test "$identity" = -; then
        codesign --force --sign - "$1"
    else
        codesign --force --options runtime --timestamp --sign "$identity" "$1"
    fi
}
sign "$runtime/Autoupdate"
sign "$runtime/Updater.app"
sign "$framework"
codesign --verify --deep --strict "$framework"

# Public verification key only. Never put the signing key in a checkout.
key=$(cat tools/updates.pub)
test "$(printf %s "$key" | base64 -D | wc -c | tr -d ' ')" = 32
plutil -insert SUPublicEDKey -string "$key" "$plist"
plutil -insert SUFeedURL -string "https://raw.githubusercontent.com/mubarakmarafa/vessel/main/docs/updates.xml" "$plist"
for name in SURequireSignedFeed SURequireFeedBundleIdentifier SUVerifyUpdateBeforeExtraction SUEnableAutomaticChecks; do
    plutil -insert "$name" -bool YES "$plist"
done
for name in SUAllowsAutomaticUpdates SUAutomaticallyUpdate SUEnableSystemProfiling; do
    plutil -insert "$name" -bool NO "$plist"
done
