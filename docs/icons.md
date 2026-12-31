# Node icons

Vessel embeds 48 icons from [Central by Iconists](https://iconists.co/) in the node headers and search palette. The artwork is © David & Storm GbR. The [Central licence](https://iconists.co/license) covers the artwork. The copy [included with the package](central-licence.md) describes public source and open-source builds under “Embedding icons in public projects”.

The remaining node symbols are original Vessel artwork in [glyphs.blood](../glyphs.blood). The Mac icon lives separately in the layered [Icon Composer project](../assets/AppIcon.icon) and [flattened PNG](../assets/AppIcon.png). If Xcode’s asset compiler is available, the app build packages the layers and an ICNS. With Command Line Tools alone the build creates an ICNS from the PNG.

## Building Vessel

The selected square, filled icons use radius 0 and stroke 2 from package version 1.2.119. They live only in [node_art.blood](../node_art.blood). Blood rasterises them once at window creation through its SVG package. Building Vessel requires neither a licence key nor a JavaScript toolchain.

## Forks and other products

Vessel's MIT licence covers its own code. It does not grant rights to the embedded Central artwork. Keep the asset notice with the project. If you plan to use these icons in an independent fork or another product, make sure your own Central licence covers that use or replace the artwork. Do not extract and distribute the icons as a library, pack or standalone download.

The application expects one SVG per node kind from `node_art` or `new_node_art`. To use a different set, replace that function's artwork with SVGs you have permission to distribute. Run `blood test` to check rendering. Never add a Central key, installation link or entire package to the repository.
