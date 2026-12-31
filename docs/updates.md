# Updating Vessel on a Mac

Preview 13 is the first editor with in-app updates. The signed [Mac download](https://github.com/mubarakmarafa/vessel/releases/latest/download/Vessel-macOS-arm64.zip) comes with [Sparkle](https://sparkle-project.org/). The companion skill in the app updates with it. A copy of the skill you installed separately stays where you put it.

## Coming from an earlier build

1. Save a fresh copy of each board to a folder outside the app. Use **⇧⌘S** in Preview 10 and later or **⌘S** on earlier previews. Keep the original files and a copy of the old app. A board that uses a new node may require the new editor.
2. Quit Vessel normally and unzip the new download. Put **Vessel.app** in Applications, replacing the old copy. Move it out of Downloads before opening it.
3. Open Vessel. Check **⌘J** for local projects or **⌘O** for your saved copy. The project library lives separately in `~/Library/Application Support/Vessel`.

## Checking for a newer version

Choose **Vessel → Check for Updates…** from the macOS menu bar. **Automatically Check for Updates** toggles background checks. A new installation checks periodically by default. You choose when to download and install. The editor continues to work offline.

Finish the active drag or edit before restarting. Vessel waits for outstanding edits to reach the local project library before continuing an update. Local recovery leaves exported files alone. Save a new portable copy if you want one. If the library can’t be written, check free space and folder access, then retry. A fresh manual download is also available from [GitHub Releases](https://github.com/mubarakmarafa/vessel/releases/latest).

## What the app checks

- The release editor requests a [signed feed](https://raw.githubusercontent.com/mubarakmarafa/vessel/main/docs/updates.xml) hosted on GitHub. Sparkle’s system profiling and automatic installation are disabled. No board, sensor reading or audio sample goes to the feed.
- The app requires a signed feed with the correct bundle identifier and verifies the ZIP before extracting it. The app contains the public verification key. GitHub also hosts a SHA-256 checksum for manual downloads.
- The updater runs only in the packaged editor. Normal source builds, MCP, command-line renders and standalone players start without it.

## Publishing a release

1. Increase `CFBundleVersion` in `Info.plist`. Build with `make package UPDATES=1 SIGN_IDENTITY="…"` on the signing Mac. The distribution script verifies the pinned Sparkle archive, embeds its arm64 runtime and license in `.build/dist/Vessel.app`, and signs the nested code first.
2. Submit the app for notarization and export the stapled app. Zip that final copy with its parent folder. Check the exact extracted payload with `codesign --verify --deep --strict`, `xcrun stapler validate` and `spctl --assess --type execute`.
3. Run `tools/appcast.sh /path/to/Vessel-macOS-arm64.zip v0.1.0-preview.N /path/to/notes.txt` with the real tag and short plain-text notes. It checks the packaged metadata, Keychain public key and ticket, signs the ZIP and the feed, then verifies the signatures. The private key stays outside this repository.
4. Stage the exact ZIP and checksum on the matching GitHub release. Check the published bytes against the signed archive. Serve `docs/updates.xml` unchanged on `main`. Formatting it after signing invalidates the feed.

For a fork, keep updates disabled or set a new bundle identifier, signing key, feed URL, release URL and Keychain account before distributing builds. See Sparkle’s [publishing guide](https://sparkle-project.org/documentation/publishing/) and [configuration reference](https://sparkle-project.org/documentation/customization/).
