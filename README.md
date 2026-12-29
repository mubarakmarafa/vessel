# Vessel

A native Mac instrument for abstract motion graphics. Patch geometry, fields and instancing together and watch the result change on the GPU.

**Freeform canvas preview.** Tidal spiral starts with 50,000 points and six connected nodes. Move the live Output anywhere on the canvas or present it fullscreen.

![Vessel’s canvas with the live spiral inside Output](docs/canvas.png)

## Try the patch

Pull the purple Field input on Set Position into empty space. The spiral loses its displacement. Drag the Noise output back to that socket. Try wiring Spiral Points straight into Render to bypass the dots and displacement. Green carries geometry, purple carries a field and teal carries a texture. Compatible sockets light up as you drag.

| Action | Control |
| --- | --- |
| Pan | Drag empty space or scroll with two fingers |
| Zoom | Pinch, mouse wheel, ⌘ scroll or the − / + buttons |
| Fit graph | ⌘0 |
| Add | Tab, type a name, choose with ↑ / ↓ and Return |
| Move or adjust | Drag a node header or scrub its value horizontally |
| Select several | Shift-click nodes, Shift-drag a box or ⌘A |
| Duplicate selection with internal wires | ⌘D |
| Delete selection | Backspace or Delete |
| Undo / redo | ⌘Z / ⇧⌘Z |
| Pause / resume | ⌘P |
| Present | Double-click Output, press ⌃⌘F or click Present. Esc returns to the canvas |

Click an Output to make it live. Only one renders at a time. To start empty, use ⌘A then Delete. Reset restores the example. Undo keeps up to 80 edits in memory.

Edits last for the session. This build supports six node types and folds repeated position and instance operations into shared shader parameters. Saving patches, live data sources and MCP are future work. See the [original spec](docs/spec.md).

## Run on Apple Silicon

Use a Mac with Xcode Command Line Tools and a graphical session. Tested on macOS 27.2.1. From the repository root, install the pinned [Blood](https://github.com/anomalyco/blood/releases/tag/v0.0.26) toolchain if needed.

```sh
curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.26
export PATH="$HOME/.blood/bin:$PATH"
blood --version
blood pkg fetch
blood build -o vessel
./vessel
```

The terminal logs wall time every 300 submitted frames. Run `blood test` for graph and interaction tests.

All Vessel application code is written in Blood. The [renderer](metal.blood) calls Apple’s Metal API directly through Blood’s Objective-C interop. The GPU runs [Metal Shading Language embedded in Blood](shader.blood). Blood’s own `pkg/ui` supplies the native window. See the [M0 measurements and limitations](docs/m0-findings.md).

Blood is pre-alpha. We pin **0.0.26** in `package.blood` and commit `package.lock`. Upgrade deliberately with a new benchmark and a review of compiler migrations.

[MIT](LICENSE)
