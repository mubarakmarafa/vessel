# Vessel

A native Mac instrument for abstract motion graphics. Patch geometry, fields and instancing together and watch the result change on the GPU.

**Try Pulse.** Click Pulse in the toolbar to load a reactive spiral. CPU load drives displacement, RAM use changes dot size, and optional system audio drives glare. Press **Present** to watch it fullscreen and **Esc** to get back to the patch.

![Pulse with live CPU and memory signals, four compositing stages and an Output preview](docs/pulse.png)

## Run on Apple Silicon

Use macOS 15 or later with Xcode Command Line Tools and a graphical session. Tested on macOS 27.2.1. Install [Blood 0.0.26](https://github.com/anomalyco/blood/releases/tag/v0.0.26) if needed, then build from the repository root.

```sh
curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.26
export PATH="$HOME/.blood/bin:$PATH"
blood pkg fetch
make run
```

`make run` builds and opens a locally signed Vessel.app. Quit any older copy before rebuilding. You can also use `blood build -o vessel && ./vessel` for everything except system audio.

### Live inputs

Orange sockets beside values accept signals. Drag CPU Load into Glare's Bloom socket to replace System Audio. Scrub Sensitivity on the source or the underlying value on the destination. The number turns orange to show the result. Pull the input into empty space to restore its manual value.

- **CPU Load** measures the busy fraction of CPU ticks across cores. **RAM Load** is an estimate based on active, wired and compressed pages. Both sample four times per second and smooth the result between samples.
- **System Audio** is experimental and off by default. Click **Audio off** to request system playback access in macOS. The meter uses the mono playback level, without a microphone or audio files. Click **Audio on** to stop. Permission and captured samples are never written to a patch. Without capture the manual value stays active. Hardware capture still needs verification on a Mac with permission granted.

### Patch files

Use **⌘S** to choose a destination for a readable JSON `.vessel` file and **⌘O** to open one. The file stores nodes, connections, values, layout, the active Output and each Output’s preview size and palette. Opened patches fit the canvas. Undo recovers the previous graph. Save before quitting, as there is no autosave.

Try [Pulse](examples/Pulse.vessel), [Current](examples/Current.vessel) or [Orbit](examples/Orbit.vessel). Each uses four real GPU passes between Render and Output. Rearrange Glare, Lens Distortion, Grain and Feedback to change the result. Feedback samples the previous final Output, and resets on patch edits.

## Try the patch

Pull the purple Field input on Set Position into empty space. The spiral loses its displacement. Drag the Noise output back to that socket. Try wiring Spiral Points straight into Render to bypass the dots and displacement. Green carries geometry, purple carries a field, orange carries a signal and teal carries a texture. Compatible sockets light up as you drag.

| Action | Control |
| --- | --- |
| Pan | Drag empty space or scroll with two fingers |
| Zoom | Pinch, mouse wheel, ⌘ scroll or the − / + buttons |
| Fit graph | ⌘0 |
| Add | Tab, type a name, choose with ↑ / ↓ and Return |
| Move or adjust | Drag a node header, scrub a value horizontally or select a node and use the floating slider |
| Change colour | Click one of six swatches below the Output image |
| Resize preview | Drag the lower-right grip on Output. The image stays at 16∶10 |
| Select several | Shift-click nodes, Shift-drag a box or ⌘A |
| Duplicate selection with internal wires | ⌘D |
| Delete selection | Backspace or Delete |
| Undo / redo | ⌘Z / ⇧⌘Z |
| Pause / resume | ⌘P |
| Present | Double-click Output, press ⌃⌘F or click Present. Esc returns to the canvas |

The floating slider sets the manual value. When a signal is connected, the orange readout on the node shows the resulting value. Select several nodes to duplicate or delete them together from the floating toolbar.

Click an Output to make it live. Resizing changes only its canvas footprint. The renderer still draws at 1728 × 1080. Only one renders at a time. To start empty, use ⌘A then Delete. Reset restores the six-node starter. Undo keeps up to 80 edits in memory.

## Development

The 16 node types share a specialised renderer. Repeated position and instance operations fold into shared shader parameters. Texture effects execute as separate passes. Graph files currently support up to 4,096 node slots. See the [visualiser direction](docs/visualiser.md) and [original spec](docs/spec.md).

The terminal logs wall time every 300 submitted frames. Run `blood test` for graph and interaction tests.

All Vessel application code is written in Blood. The [renderer](metal.blood) calls Apple’s Metal API directly through Blood’s Objective-C interop. The GPU runs [Metal Shading Language embedded in Blood](shader.blood). Blood’s own `pkg/ui` supplies the native window. See the [M0 measurements and limitations](docs/m0-findings.md).

Blood is pre-alpha. We pin **0.0.26** in `package.blood` and commit `package.lock`. Upgrade deliberately with a new benchmark and a review of compiler migrations.

[MIT](LICENSE)
