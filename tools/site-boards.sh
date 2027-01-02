#!/bin/sh
# Keep gallery downloads local to each site so
# browsers honour the download attribute and retain the .vessel suffix.
set -eu
cd "$(dirname "$0")/.."
mode=${1:---check}
case "$mode" in
    --check) ;;
    --write) mkdir -p docs/boards ;;
    *) echo "Usage: $0 [--check|--write]" >&2; exit 2 ;;
esac

# Vercel's Linux build image ships Git but doesn't include cmp.
same_bytes() {
    if command -v cmp >/dev/null 2>&1; then
        cmp "$1" "$2"
    else
        git diff --quiet --no-index -- "$1" "$2"
    fi
}

# Read the actual links, including the extra scene in the hero reel.
files=$(grep -Eo 'href="boards/[^"]+\.vessel"' docs/index.html |
    sed -e 's|^href="boards/||' -e 's/"$//' -e 's/%20/ /g' | sort -u)
test -n "$files"
printf '%s\n' "$files" | while IFS= read -r board; do
    case "$board" in */*|.*|'') exit 1 ;; esac
    source="examples/$board"
    if [ ! -f "$source" ]; then source="examples/modeling/$board"; fi
    test -s "$source" || { echo "No example for $board" >&2; exit 1; }
    if [ "$mode" = --write ]; then cp "$source" "docs/boards/$board"; fi
    same_bytes "$source" "docs/boards/$board" || { echo "Run $0 --write to refresh $board" >&2; exit 1; }
done
for path in docs/boards/*.vessel; do
    printf '%s\n' "$files" | grep -Fqx "$(basename "$path")" ||
        { echo "Unlinked download at $path" >&2; exit 1; }
done
printf '%s\n' 'Gallery downloads match the examples.'
