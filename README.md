# Vessel

A native Mac instrument for abstract motion graphics. Patch geometry, fields and instancing together and watch the result change on the GPU.

**Click Spheres** to open [Sphere Field](examples/Spheres.vessel). A wave passes through 77 spheres. Each one gets its own radius from its index and the scene clock. Click the sample on **Colour** to pick a colour or enter a hex value. Drag Gain to adjust brightness. Click **Present** for fullscreen and **Esc** to return.

![Sphere Field running in Vessel with a grid, field nodes and a live 3D Output](docs/spheres.png)

## Three ways to change the scene

1. **Visualise CPU history.** Drag the CPU History output to **Value** on Map Range, replacing Sine. Each sphere reads a different sample, newest first. The 11 × 7 grid shows about 19 seconds of activity at four samples per second. Try scrubbing Sensitivity. Use ⌘Z to get the wave back.
2. **Spin cubes.** Hover over empty space, press Tab, type Cube and press Return. Connect its Mesh output to **Instance** on Instance on Points. Connect Scene Time to **Rotation**. The original scale field keeps working.
3. **Change the geometry.** Drag Vertices X or Vertices Y on Grid. Drag Subdivisions on Ico Sphere to switch between 20, 80 and 320 triangles. Wire a primitive directly into Render to see a single mesh.

## Build a patch from scratch

Click **New**, then double-click empty space and search for Cube. Drag its Mesh output to empty space, type Render and press Return. Drag Render’s Texture output to empty space and choose Output. Each new node and its cable share one undo step. **Arrange** lays the graph out from left to right and fits it to the window.

Diamond sockets mark fields. A white cable snaps to compatible sockets as you drag. Drop an empty input on the canvas to search for a source. Pull a connected input into empty space to unplug it. Escape cancels the picker.

[Watch the eight-second demo](docs/trace.mp4) of cable lighting and live colour editing. The leading edge glows as it fills the cable from deep red to warm crimson. A Metal compute shader generates one shared light texture at startup. The editor moves it along the wire and fades a softer reflection across each socket. The colour fades after reaching the next node and the pulse continues down each branch. Click **Trace** to follow all inputs that lead to the active Output, including when playback is paused. The animation shows dependencies, independent of actual GPU timing.

### Perform a patch

Select a node and click **Pin** to keep its slider in a floating panel. **Pins** or ⌘I shows and hides the panel. Present starts with the controls hidden. Press Tab in fullscreen to bring them back. Pins save with the patch.

Click empty space to reveal the time ruler. Drag to seek and pause, use ↤ to rewind, or press ⌘P to resume. The duration button cycles through 4, 8, 16 and 32 seconds. **Loop** repeats the chosen interval from zero. With looping off, the ruler follows successive intervals. Scrubbing changes scene time and resets feedback. It cannot replay past live inputs. Playback settings last for the current session.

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

Click **Pulse** to load a spiral driven by CPU load, RAM use and optional system audio. Round sockets beside values accept signals. Drag CPU Load into Glare's Bloom socket to replace System Audio. Scrub Sensitivity on the source or the underlying value on the destination. Pull the input into empty space to restore its manual value.

- **CPU Load** measures the busy fraction of CPU ticks across cores. **RAM Load** is an estimate based on active, wired and compressed pages. Both sample four times per second and smooth the result between samples.
- **System Audio** is experimental and off by default. Click **Audio off** to request system playback access in macOS. The meter uses the mono playback level, without a microphone or audio files. Click **Audio on** to stop. Permission and captured samples are never written to a patch. Without capture the manual value stays active. Hardware capture still needs verification on a Mac with permission granted.

### Patch files

Use **⌘S** to choose a destination for a readable JSON `.vessel` file and **⌘O** to open one. The file stores nodes, connections, values, layout, the active Output and each Output’s preview size. Earlier patches with custom Output swatches, Gain, signal links or pinned Gain automatically move those settings to a Colour node when opened. Opened patches fit the canvas. Undo recovers the previous graph. Save before quitting, as there is no autosave.

Try [Pulse](examples/Pulse.vessel), [Current](examples/Current.vessel) or [Orbit](examples/Orbit.vessel). Each uses four real GPU passes between Render and Output. Rearrange Glare, Lens Distortion, Grain and Feedback to change the result. Feedback samples the previous final Output, and resets on patch edits.

## Try the patch

Pull the Field input on Set Position into empty space. The spiral loses its displacement. Drag the Noise output back to that socket. Try wiring Spiral Points straight into Render to bypass the dots and displacement. Compatible sockets light up as you drag.

| Action | Control |
| --- | --- |
| Pan | Drag empty space or scroll with two fingers |
| Zoom | Pinch, mouse wheel, ⌘ scroll or the − / + buttons |
| New patch | ⌘N |
| Fit graph | ⌘0 |
| Arrange graph | ⌘L |
| Trace active Output | ⌘T |
| Toggle pinned controls | ⌘I or Tab in fullscreen |
| Add | Tab or double-click empty space. Type a name or initials, then use ↑ / ↓ and Return |
| Move or adjust | Drag a node header, scrub a value horizontally or select a node and use the floating slider |
| Adjust scrub speed | Hold Option for fine or Command for coarse before dragging a value |
| Change colour | Connect Render → Colour → Output. Click the sample, drag the hue strip and shade plane, or enter six hex digits and press Return |
| Resize preview | Drag the lower-right grip on Output. The image stays at 16∶10 |
| Select several | Shift-click nodes, Shift-drag a box or ⌘A |
| Duplicate selection with internal wires | ⌘D |
| Delete selection | Backspace or Delete |
| Undo / redo | ⌘Z / ⇧⌘Z |
| Pause / resume | ⌘P |
| Present | Double-click Output, press ⌃⌘F or click Present. Esc returns to the canvas |

Every node follows the same layout. Drag the title to move it, connect inputs on the left and take the result from the right. Numeric rows show the label on the left and value on the right. Drag horizontally anywhere on the row to change it. Each drag is one undo step. The colour picker previews changes as you drag. Click outside or press Esc to close it.

The floating slider sets the manual value. When a signal is connected, the readout on the node shows the resulting value. Select several nodes to duplicate or delete them together from the floating toolbar.

Click an Output to make it live. Resizing changes only its canvas footprint. The renderer still draws at 1728 × 1080. Only one renders at a time. New clears the canvas in one undoable step. Reset restores the seven-node starter. Undo keeps up to 80 edits in memory.

## Development

The 27 node types share a specialised renderer. The mesh path draws depth-tested triangles with perspective and fixed lighting. One active Output can display a single mesh or one instanced prototype. Scale is uniform per instance, Rotation is local Z in radians, and Selection takes a Less Than field. Map Range clamps −1…1 to 7% through the chosen maximum. Scene Time at 100% advances one turn every eight seconds. CPU History keeps 1,024 samples in memory and wraps indices. Samples are local to the running session.

This is a subset of [Blender’s geometry model](docs/geometry-nodes-research.md). There is no mesh editing, realization, nested instancing or general transform stack yet. Existing 0.1 dot patches still open with the original node shown as Point Sprites. The mesh version of Instance on Points needs both geometry inputs. Fields run in the vertex shader. The preview limits each field chain to 32 nodes and each mesh draw to 12 million submitted vertices. The counter reports candidate sites before Selection. Glare, Lens Distortion, Grain and Feedback execute as separate passes. Colour controls the base colour and final gain. Lighting and tone mapping affect the displayed pixels. Older swatches retain their original shading until you pick a new colour. If several Colour nodes are connected, the one closest to Output sets the colour and their gains multiply up to 64×. Files support 4,096 node slots. See the [visualiser direction](docs/visualiser.md) and [original spec](docs/spec.md).

The terminal logs wall time every 300 submitted frames. Run `blood test` for graph and interaction tests.

All Vessel application code is written in Blood. The [renderer](metal.blood) calls Apple’s Metal API directly through Blood’s Objective-C interop. The GPU runs [Metal Shading Language embedded in Blood](shader.blood). Blood’s own `pkg/ui` supplies the native window. See the [M0 measurements and limitations](docs/m0-findings.md).

Blood is pre-alpha. We pin **0.0.26** in `package.blood` and commit `package.lock`. Upgrade deliberately with a new benchmark and a review of compiler migrations.

[MIT](LICENSE)
