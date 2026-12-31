# Shared, pinned release tools and runtime. Sourced by distribution scripts.
# The caller provides an empty, disposable $stage.
cache=.build/update
version=2.11.2
archive="$cache/Sparkle-$version.tar.xz"
digest=5bf1bedbee125ed4de7fa2499969976ba5bd8e2a5bd0c2e3a6ad8757178ac528
if ! test -s "$archive"; then
    curl --fail --show-error --location --retry 3 --proto '=https' \
        "https://github.com/sparkle-project/Sparkle/releases/download/$version/Sparkle-$version.tar.xz" \
        -o "$stage/archive"
    mv "$stage/archive" "$archive"
fi
echo "$digest  $archive" | shasum -a 256 -c -
tar -xf "$archive" -C "$stage"
