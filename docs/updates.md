# Updating Vessel on a Mac

Preview 13 is the first editor with in-app updates. Official builds include [Sparkle](https://sparkle-project.org/). The companion skill in the app updates with it. A copy of the skill you installed separately stays where you put it.

## Coming from an earlier build

1. Save a fresh copy of each board to a folder outside the app. Use **⇧⌘S** in Preview 10 and later or **⌘S** on earlier previews. Keep the original files and a copy of the old app. A board that uses a new node may require the new editor.
2. Quit Vessel with **⌘Q**. If you have a disk image, open it. For an update ZIP, expand it in **Downloads**. In Finder, drag **Vessel.app** into **Applications**. Replace the older app if prompted and eject the image if you mounted one.
3. Open **Vessel.app** from Applications. Check **⌘J** for local projects or **⌘O** for your saved copy. The project library lives separately in `~/Library/Application Support/Vessel`.

## Finish installing Vessel

macOS can run a temporary, read-only copy even when you see an app in Applications. A ZIP expanded directly into Applications or an app moved by a script can trigger this [Sparkle warning](https://github.com/sparkle-project/Sparkle/discussions/2688).

**Preview 16 and later** offer **Show Copy & Quit** when the running copy is read-only. Vessel saves the board, opens an **Install Vessel** folder in Finder and quits. Drag **Vessel.app** onto **Applications**. Open the installed app from Applications, then choose **Vessel → Check for Updates…**. If you chose **Later**, the same menu command brings the offer back. You decide what to replace in Finder.

**Already in Applications on an older build?** Save your work, quit Vessel, and use Finder to drag **Vessel.app** out of Applications into a temporary folder on your Mac. Drag it back in using Finder. Open that copy directly from Applications and check again. You can also [install the latest copy](#coming-from-an-earlier-build) from Downloads. If there’s an old copy in the Dock, use **Options → Show in Finder** to check which app it points to.

Leave your projects and macOS security settings in place. If the Mac is managed and you can't install in Applications, ask your administrator for a writable install location.

## Checking for a newer version

Choose **Vessel → Check for Updates…** from the macOS menu bar. **Automatically Check for Updates** toggles background checks. A new installation checks periodically by default. You choose when to download and install. The editor continues to work offline.

If GitHub shows a release that just went live and Vessel says you’re up to date, give it a few minutes and check again. GitHub can refresh the download page and the update feed at different times.

Finish the active drag or edit before restarting. Vessel waits for outstanding edits to reach the local project library before continuing an update. From Preview 16, an update also saves a local copy of a board you opened from a file, even if you haven't edited it. Your original file stays untouched. If the library can’t be written, check free space and folder access, then retry. If your old preview cannot update itself, the [latest release](https://github.com/mubarakmarafa/vessel/releases/latest) also carries the update ZIP.

## What the app checks

- The release editor requests a [signed feed](https://raw.githubusercontent.com/mubarakmarafa/vessel/main/docs/updates.xml) hosted on GitHub. Sparkle’s system profiling and automatic installation are disabled. No board, sensor reading or audio sample goes to the feed.
- The app requires a signed feed with the correct bundle identifier and verifies the ZIP before extracting it. The app contains the public verification key. GitHub also hosts a SHA-256 checksum for manual downloads.
- The updater runs only in the packaged editor. Normal source builds, MCP, command-line renders and standalone players start without it.

## Distribution

The editor in an official installer and the copy delivered by Sparkle use the same signed app bundle. The installer can be distributed separately. Existing preview users keep their updates. The update ZIP contains the complete application and is publicly readable. Keep the appcast and its enclosures available without a login. A build from source has no updater by default.

## Publishing a release

1. Increase `CFBundleVersion` in `Info.plist`. Build with `make package UPDATES=1 SIGN_IDENTITY="…"` on the signing Mac. The distribution script verifies the pinned Sparkle archive, embeds its arm64 runtime and license in `.build/dist/Vessel.app`, and signs the nested code first.
2. Submit the app for notarization and export the stapled app. Zip that final copy with its parent folder. Use `Vessel-update-<build>.zip`, with the numeric `CFBundleVersion` in place of `<build>`. The tools also accept the original `Vessel-macOS-arm64.zip` name. Check the exact extracted payload with `codesign --verify --deep --strict`, `xcrun stapler validate` and `spctl --assess --type execute`.
3. Run `tools/appcast.sh /path/to/Vessel-update-26.zip v0.1.0-preview.N /path/to/notes.txt` with the real tag and short plain-text notes. It checks the packaged metadata, Keychain public key and ticket, signs the ZIP and the feed, then verifies the signatures. The private key stays outside this repository.
4. Publish the exact ZIP and its `.sha256` file on the matching GitHub release. Run `tools/check-update.sh /path/to/Vessel-update-26.zip` from the repo root. It downloads both files anonymously and compares them to the archive used for signing. Keep the old feed live until that passes.
5. Push the signed `docs/updates.xml` unchanged on `main`. Formatting it after signing invalidates the feed. Repeat the check with `--live`. GitHub can cache the plain and compressed responses separately. If either differs, compare the pushed file with the signed copy and repeat the check after the cache refreshes.
6. Exercise the upgrade from an older build in a disposable library, including a last-second edit and relaunch.

For a fork, keep updates disabled or set a new bundle identifier, signing key, feed URL, release URL and Keychain account before distributing builds. See Sparkle’s [publishing guide](https://sparkle-project.org/documentation/publishing/) and [configuration reference](https://sparkle-project.org/documentation/customization/).
