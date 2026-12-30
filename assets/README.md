# Vessel icon

Open [AppIcon.icon](AppIcon.icon) in [Icon Composer](https://developer.apple.com/icon-composer/) to edit the layered artwork. The matte ground belongs to the document. The selected design, Drift, uses five original SVG layers for light falloff, two curved vessels, a softly rounded node, a fine screen texture and circular sockets. Material highlights, glass and drop shadows on those layers are off so the silhouette stays flat.

The application build compiles the document with Xcode’s asset compiler. A Mac with only Command Line Tools can build with the flattened [AppIcon.png](AppIcon.png) instead. That PNG is the default macOS rendition exported from the same document. To refresh it from the repository root on a Mac with Xcode installed, run

```sh
"$(xcode-select -p)/../Applications/Icon Composer.app/Contents/Executables/ictool" \
  assets/AppIcon.icon --export-image --output-file assets/AppIcon.png \
  --platform macOS --rendition Default --width 1024 --height 1024 --scale 1
```

The icon and its source layers are covered by Vessel’s MIT licence. They use no third-party artwork.
