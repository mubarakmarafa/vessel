# Vessel

A native Mac instrument for abstract motion graphics. Patch geometry, fields and instancing together and watch the result change on the GPU.

**M1a · The first playable patch.** Tidal spiral starts with 50,000 points and six connected nodes. Change the field, bypass a stage or move the nodes around while it runs.

![Vessel’s six-node patch, live Metal preview and parameter inspector](docs/m1a.png)

## Try the patch

- Select a node to inspect it. Drag its header to move it. Drag the value horizontally or use the inspector slider.
- Pull the purple **Field** input on **Set Position** into empty space. The spiral loses its displacement. Drag **Noise → Field** back into that input to restore displacement.
- Connect **Spiral Points** directly to **Render** to see the raw points. Reconnect **Instance on Points** to bring back sized, coloured dots.
- Green sockets carry geometry, purple carries a field and teal carries a texture. Each input accepts one source. Invalid types and cycles leave the existing connection intact.
- **⌘P** pauses playback. You can edit a paused frame. **Reset patch** restores the six nodes, wires and settings. **Esc** quits.

This build has a fixed canvas and six nodes. Edits last for the session. Adding nodes, saving patches, undo and MCP are on the [roadmap](docs/spec.md).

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

On an M4 Mac mini, the default patch with the editor visible submitted 1,800 frames in 30.0005 seconds after a 300-frame warm-up (60.00 fps, 16.67 ms/frame). This measures submission throughput at rest, without active dragging. The terminal logs wall time every 300 submitted frames. Run `blood test` for graph and interaction tests.

All Vessel application code is written in Blood. The [renderer](metal.blood) calls Apple’s Metal API directly through Blood’s Objective-C interop. The GPU runs [Metal Shading Language embedded in Blood](shader.blood). Blood’s own `pkg/ui` supplies the native window. See the [M0 measurements and limitations](docs/m0-findings.md).

Blood is pre-alpha. We pin **0.0.26** in `package.blood` and commit `package.lock`. Upgrade deliberately with a new benchmark and a review of compiler migrations.

[MIT](LICENSE)
