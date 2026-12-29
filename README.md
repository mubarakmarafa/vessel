# Vessel

A native Mac design tool for motion graphics. Build a shape, repeat it across a field of points and let sound or live data move it. The preview lives on the canvas. Open it fullscreen to perform the patch.

**48 node types · Apple Silicon · Blood 0.0.26 · Metal**

![Transit in Vessel. A field of polished rings surrounds an ember-coloured sphere. The geometry, materials and three post effects sit beside their live Output.](docs/transit.png)

[Watch an MCP client build this scene](docs/agent.mp4) · [Watch three audio bands drive a patch](docs/trace.mp4) · [Open the Transit graph](examples/Transit.vessel)

## Run

Use macOS 15 or later on Apple Silicon with Xcode Command Line Tools and a graphical session. From the repository root, install [Blood 0.0.26](https://github.com/anomalyco/blood/releases/tag/v0.0.26) if needed, then run the app.

```sh
curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.26
export PATH="$HOME/.blood/bin:$PATH"
blood pkg fetch
make run
```

`make run` builds and opens a locally signed Vessel.app. Quit an older copy before rebuilding. You can also run `blood build -o vessel && ./vessel` for everything except system audio.

## Try a scene

- **[Transit](examples/Transit.vessel)** · Choose **Examples → Transit**. Drag inside Output to orbit the sculpture. Open **Light** on Render and turn the key light. Scrub the metallic finish or change the orange sphere’s colour.
- **[Spectrum](examples/Spectrum.vessel)** · Choose **Examples → Spectrum**, then **Audio off → Test bands**. Watch Bass, Midrange and Treble take turns, then move together. Drag Treble to **Scale at +1** on Map Range to make the cubes respond to highs. Try connecting Bass to both colour and bloom. One signal can drive several inputs.
- **[Halo](examples/Halo.vessel)** · Change either stop of the Colour Ramp. The same 3D noise field sets the size and colour of 576 spheres on a torus.
- **[Spheres](examples/Spheres.vessel)** · Replace Sine with CPU History at the Value socket of Map Range. Each of 77 spheres now shows a different sample from the last 19 seconds.
- **[Pulse](examples/Pulse.vessel)** · CPU load bends a spiral and memory use changes dot size. Try moving Feedback before or after the other effects. [Current](examples/Current.vessel) and [Orbit](examples/Orbit.vessel) offer two more starting points via **Open**.

![Spectrum with three independent signal sources connected to a field of cubes](docs/spectrum.png)

**Test bands** is silent and needs no permissions. **System audio** is experimental, opt-in and uses the Mac’s playback mix. **JSON Data** reads a value from a file you select. **GitHub Activity** pulses on changes to a public repository’s latest commit. Permissions, feed locations and readings stay out of patch files. See [live signals and mapping examples](docs/reactivity.md).

## Build with an agent

Open **New → Build with an agent**, or use the **MCP** menu to keep the current board. Choose **Observe**. Copy the prompt for Codex or Claude Code and paste it into your agent with an image, clip or link. For example, try this with a reference you like.

> Pick out the shapes, the palette and the rhythm. Build an eight-second interpretation with real geometry. Keep my existing work, pin the three controls I’ll want to play with, and show me frames at 0, 2, 4 and 6 seconds.

The agent interprets the reference. Vessel exposes the graph, node catalogue, diagnostics, dry runs and PNG rendering over MCP. Switch to **Patch** when ready to let it edit. One transaction is one undo step. Access covers local clients running under your macOS account until you turn it off or quit. New sessions start with MCP off. See [setup, permissions and file mode](docs/mcp.md).

## Patch by hand

Choose **New**, press **Tab**, search for Cube and press Return. Drag its output into empty space and choose Render. Drag the Texture socket into empty space and choose Output. Press ⌘0 to frame the graph.

Every node has inputs on the left and an output on the right. Diamonds mark fields. Drag a white cable near a compatible socket to snap it into place. A red pulse traces the connection. **Trace** replays the active graph’s dependencies independently of GPU timing. Pull an input into empty space to unplug it. Dropping a new connection on an occupied input replaces the old one.

| Action | Control |
| --- | --- |
| Add or search | Tab or double-click empty space. Arrow keys navigate, Return adds |
| Pan or zoom the board | Drag empty space or scroll with two fingers. Pinch, use the wheel or click − / + to zoom |
| Fit or arrange | ⌘0 or ⌘L |
| Move or edit | Drag a header to move a node. Scrub a numeric row horizontally. Hold Option for fine or Command for coarse adjustment |
| Change colour | Click a sample or ramp stop. Drag the hue strip and shade plane, or enter six hex digits and press Return |
| Compose the camera | Drag inside Output to orbit, Shift-drag to pan, pinch to zoom. **Reset** restores the starting view |
| Resize the preview | Drag the lower-right grip. The frame stays at 16∶10 |
| Select several | Shift-click, Shift-drag a box or ⌘A |
| Duplicate or delete | ⌘D keeps internal wires. Backspace or Delete removes the selection |
| Undo or redo | ⌘Z or ⇧⌘Z |
| Trace or toggle pins | ⌘T or ⌘I |
| Pause or resume | ⌘P. Click empty space for the ruler, then drag to seek |
| Present | Double-click Output, press ⌃⌘F or click Present. Tab toggles pins and Esc returns to the board |
| New, open or save | ⌘N, ⌘O or ⌘S |

Select a node and click **Pin** to keep its primary control close while performing. Drag the grip to move the controls. Canvas and fullscreen positions are independent. Pins save with the patch. The timeline loops over 4, 8, 16 or 32 seconds. Seeking resets feedback. Live measurements have no rewind history beyond the dedicated history nodes.

## Current scope

Vessel is an early, working editor. It saves readable JSON `.vessel` files with node IDs, connections, controls, layout and camera settings. Save before quitting. There is no autosave. Undo keeps up to 80 edits. Older Output colours and gain migrate to a Colour node when opened.

- **Geometry** follows a [subset of Blender’s model](docs/geometry-nodes-research.md). Instance on Points takes a point source and one primitive prototype. Transform Geometry and Set Material work on branches. Join Geometry combines draws. There is no nested instancing, general mesh editing or realisation.
- **Fields** run in Metal’s vertex stage. Rotation is local Z in radians. Selection takes a Less Than field. Map Range maps −1 and +1 to two editable scale endpoints. Scene Time at 100% advances one turn every eight seconds.
- **Rendering** uses one active Output and 1728 × 1080 working textures. Set Material controls per-branch colour and finish. Colour supplies a fallback tint and multiplies final gain. Drag the marker in Colour Ramp to adjust its midpoint. Glare, Blur, Exposure + Gamma, Vignette, Chromatic Aberration, Lens Distortion, Grain and Feedback run as GPU passes. Blur uses two axes. Feedback samples the previous final image.
- **Limits** include 4,096 node slots, 32 nodes per field chain, 64 draws, a 12-million-vertex scene budget and 32 active post effects. The site counter counts candidates before Selection. [Agent edits](docs/mcp.md) have smaller transaction and workload limits.

## Development

All application code is Blood. Blood’s native UI package hosts the window. The [renderer](metal.blood) calls Metal through Blood’s Objective-C interop, with [shader source embedded in Blood](shader.blood). There is no separate native shim.

```sh
blood check
blood lint
blood test
blood build -o vessel
```

Blood is pre-alpha. We pin **0.0.26** in [package.blood](package.blood) and commit [package.lock](package.lock). Review migrations and rerun the benchmarks before changing it. See the [current verification notes](docs/verification.md), [M0 measurements](docs/m0-findings.md), [visualiser direction](docs/visualiser.md) and [original spec](docs/spec.md).

Vessel’s code is [MIT licensed](LICENSE). The embedded **Central** icon artwork has [separate terms](docs/icons.md). Builds need no icon key. Check your own licence or replace the artwork before reusing the icons in an independent product.
