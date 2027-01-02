#!/bin/sh
# Local, opt-in integration test. No SMAppService registration, editor
# state, user hooks, physical audio devices or production notifications.
set -eu
cd "$(dirname "$0")/.."
stage=$(mktemp -d /tmp/vessel-meters.XXXXXX)
cleanup() {
    if [ -n "$pid" ]; then kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; fi
    for other in $listeners; do kill "$other" 2>/dev/null || true; wait "$other" 2>/dev/null || true; done
    rm -rf "$stage"
}
pid=
listeners=
trap cleanup EXIT
src="$stage/source"
home="$stage/home"
root="$home/Library/Application Support/Vessel"
item="$stage/Probe.app/Contents/Library/LoginItems/Vessel Meters.app"
bin="$item/Contents/MacOS/VesselMeters"
mkdir -p "$src" "$root" "$item/Contents/MacOS"
cp ./*.blood package.lock "$src/"
cp tools/meters-main.blood.in "$src/main.blood"
scope=$(basename "$stage")
for file in saver_meters.blood saver_music.blood meter_settings.blood; do
    sed -i '' "s/com[.]mubarakmarafa[.]vessel[.]/com.mubarakmarafa.$scope./g" "$src/$file"
    grep -Fq "com.mubarakmarafa.$scope." "$src/$file"
    if grep -Fq 'com.mubarakmarafa.vessel.' "$src/$file"; then
        echo "Unscoped notification in $file" >&2
        exit 1
    fi
done
# Keep the real lifecycle, mixer, meter quantization and saver decoder.
# Inject deterministic positive levels at the hardware mailbox only.
sed -i '' -e 's/let error=start_audio(mut tap)/tap.cell=meter_cell(48000.0); let error=if tap.cell==0 {"allocation failed"} else {""}/' \
    -e 's/poll_meter(mut tap,mut audio,now,dt)/publish_level(tap.cell,0.76);publish_level(tap.cell+4,0.55);poll_meter(mut tap,mut audio,now,dt)/' "$src/meters_helper.blood"
(cd "$src" && blood build --offline -o "$bin")
# A broken substitution must fail closed, before launching anything.
if nm -u "$bin" | grep -q 'AudioHardwareCreateProcessTap'; then echo 'Live capture linked in probe' >&2; exit 1; fi
cp tools/Meters.plist "$item/Contents/Info.plist"
plutil -replace CFBundleIdentifier -string "com.mubarakmarafa.$scope" "$item/Contents/Info.plist"
codesign -s - --force "$item"
cp tools/meters-probe.blood.in "$src/main.blood"
(cd "$src" && blood build --offline -o "$stage/probe")
# One hook installation serves concurrent apps. Use separate processes so
# the test covers kernel leases, startup races and real CLI input.
mkdir -p "$home/Library/Caches"
for role in legacy receiver receiver receiver; do
    HOME="$home" "$stage/probe" "$role" &
    listeners="$listeners $!"
done
address="$home/Library/Caches/vessel-activity.sock"
for target in "$address" "$address.0" "$address.1" "$address.2"; do
    n=0
    while [ ! -S "$target" ]; do
        n=$((n + 1))
        if [ "$n" -gt 100 ]; then echo "Listener unavailable: $target" >&2; exit 1; fi
        sleep 0.02
    done
done
printf '%s\n' '{"session_id":"probe-1","hook_event_name":"PreToolUse"}' | HOME="$home" "$stage/probe" activity codex
printf '%s\n' '{"session_id":"probe-2","hook_event_name":"PreToolUse","tool_name":"AskUserQuestion"}' | HOME="$home" "$stage/probe" activity claude
for other in $listeners; do wait "$other"; done
listeners=
echo "OK · One Codex hook and one Claude Code hook reached four simultaneous listeners, including a legacy export"
printf '%s' '{"music":false,"agents":true,"check_ms":0}' > "$root/Background Meters.json"
chmod 600 "$root/Background Meters.json"
HOME="$home" "$bin" >"$stage/login.log" 2>&1 &
pid=$!
HOME="$home" "$stage/probe" || { code=$?; cat "$stage/login.log" >&2; echo "Meters probe failure $code" >&2; exit "$code"; }
for ignored in 1 2 3 4 5 6 7 8; do
    if ! kill -0 "$pid" 2>/dev/null; then
        wait "$pid"; pid=
        echo "OK · Local hook, disabled audio, live meters, foreground handoff, idle expiry and shutdown"
        exit 0
    fi
    sleep 0.25
done
echo "Helper did not stop" >&2
exit 1
