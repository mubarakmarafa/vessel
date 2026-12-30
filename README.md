# Vessel

**The everything visualizer.** Wire bass to the height of a bouncing sphere, turn your CPU history into a landscape, or make a red light come on when a coding agent needs you.

Vessel is an open-source motion graphics editor for Apple Silicon Macs. Its native window, graph, audio analysis and renderer are written in [Blood](https://github.com/anomalyco/blood). You can make a patch by hand or give a reference image to an agent and review its work on the canvas.

[Watch the 24-second film](https://mubarakmarafa.github.io/vessel/launch.mp4) · [Visit the site](https://mubarakmarafa.github.io/vessel/) · [Mac preview](https://github.com/mubarakmarafa/vessel/releases/tag/v0.1.0-preview.1) · [Browse the patches](examples/)

![Vessel’s native editor. Red cables light up on their way to a gold iris in the Output node.](docs/editor.png)

## Build and run

The **0.1 preview** targets Apple Silicon, macOS 15 or later, and a Mac desktop session. Install Xcode Command Line Tools with `xcode-select --install` if needed. Vessel pins **Blood 0.0.26** in [package.blood](package.blood). Skip the installer if you already have [that version](https://github.com/anomalyco/blood/releases/tag/v0.0.26).

```sh
git clone https://github.com/mubarakmarafa/vessel.git
cd vessel
curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.26
export PATH="$HOME/.blood/bin:$PATH"
blood pkg fetch
make run
```

`make run` builds, signs locally and opens `Vessel.app`. Quit an older copy before rebuilding it. The prebuilt zip is ad hoc signed and has no Apple notarization. Gatekeeper may block the download on another Mac. Keep the bundle for system audio. For a quick development run, use `blood build -o vessel && ./vessel examples/Torque.vessel`.

## Pick something to watch

Open **Examples** and hover over a tile to see it move. All 28 examples are editable. Double-click the picture inside **Output** to go fullscreen. Press **Esc** to come back.

![The 28 live examples in Vessel, from kinetic sculptures and glass to particle trails and woven curves.](docs/examples.png)

| Start with | Try this |
| --- | --- |
| [Iris](examples/Iris.vessel) | Choose **Audio → Test bands**. Watch the aperture, filaments and sparks move separately. Switch to **System audio** to use music playing on your Mac. |
| [Hop](examples/archive/Hop.vessel) | Send bass and beat onsets into a ring of bouncing red spheres. Try rerouting the lift to Treble. |
| [Spectrum](examples/Spectrum.vessel) | Disconnect each band in turn to see how a torus made of spheres expands, folds and scatters. |
| [Keystroke](examples/Keystroke.vessel) | On Typing, choose **Count typing…** and enable it. Type in another window. Vessel reads a count of key presses, never the characters. |
| [Beacon](examples/archive/Beacon.vessel) | Choose **☰ → Agent activity → Try demo**. Work, tools and tokens animate the instrument. Its center turns red when an agent is waiting. |
| [Loom](examples/Loom.vessel) | Let Claude Code and Codex activity bend separate strands. [Connect a real session](docs/agent-activity.md) when you’re ready. |
| [Pulse](examples/archive/Pulse.vessel) | CPU and RAM move 50,000 points. Put Feedback before or after Glare and compare the trails. |
| [Prism](examples/archive/Prism.vessel) | Connect a number in [your own JSON file](docs/reactivity.md#watch-a-local-json-file) to the glass. [Topograph](examples/Topograph.vessel) can react to commits on a public GitHub repository. |

Every connection is yours to change. Drag a signal to more than one control or swap a source without rebuilding the scene. **Test bands** is silent. System audio, typing, agent activity, data feeds and MCP are opt-in. [How live inputs work](docs/reactivity.md)

## Make a patch

Start a new board with **⌘N**. Press **Tab**, type **Cube** and press Return. Drag from its output into empty space and choose **Render**. Repeat with the Texture socket and choose **Output**. You now have a small scene you can orbit, light and edit.

For a field of spheres, wire **Grid → Instance on Points → Render → Output**. Feed **Ico Sphere** into **Instance**, then connect **Bass** to **Scale**. Start **Test bands**, move the wire to **Midrange**, and try a different primitive. [Spheres](examples/archive/Spheres.vessel) adds a wave that changes the size at each point.

| Action | Shortcut or gesture |
| --- | --- |
| Add or find a node | Tab or double-click empty space |
| Pan and zoom | Drag the canvas or scroll with two fingers. Pinch to zoom |
| Frame everything or just the selection | ⌘0 or ⌘2 |
| Move, select and duplicate | Drag a header, Shift-click or Shift-drag a box, then ⌘D |
| Change a value | Scrub horizontally. Option is fine, Command is coarse. Click a color to pick or enter hex |
| Patch or disconnect | Drag from a socket. Drop on a compatible input to replace its wire. Pull an input into space to disconnect |
| Group, edit exposed ports, fold | ⌘G, ⌘E, ⌘Return. Ungroup with ⇧⌘G |
| Copy, cut or paste in Vessel | ⌘C, ⌘X, ⌘V |
| Save or insert a reusable selection | ⌥⌘S, ⌥⌘O |
| Arrange, trace, show pins | ⌘L, ⌘T, ⌘I |
| Move the camera | Drag inside Output to orbit. Shift-drag to pan. Pinch to zoom |
| Pause or present | ⌘P or ⌃⌘F. Tab toggles pinned controls while presenting |
| Undo or redo | ⌘Z, ⇧⌘Z |
| Open or save as | ⌘O, ⌘S |

[Groups](docs/groups.md) can expose just the controls you want to perform with. Red pulses show the path to the active Output. Toggle **Signal flow** or open **Timing** from ☰. The clock runs continuously by default.

A `.vessel` file is editable JSON. It keeps the patch, layout, camera, groups and pins. Vessel saves a recovery copy after edits in `~/Library/Application Support/Vessel`. Use **☰ → Recent projects** to recover work. Save a named file with ⌘S to keep or share it.

## Build from a reference with Claude Code or Codex

Choose **☰ → Connect an agent**, select **Observe**, and copy the reference prompt for your host. Paste it with an image and a direction like this one.

> Build a little brass percussion instrument from this picture. Make the red beads jump on the beat. Leave me controls for bounce height and tempo. Show me the graph and offer your best version for review.

The agent can render the artwork and inspect the board without changing either. Click **Review edit** to compare, arrange, apply or discard its proposal. Applying it takes one undo step. You can keep **Observe** on throughout. **Patch** separately allows direct edits by local clients.

[Set up MCP](docs/mcp.md) · [See the reference experiments](docs/reference/README.md) · [Connect agent activity as an input](docs/agent-activity.md)

## Under the hood

- **80 node types** span geometry, fields, materials, signals and compositing. [Render](scene.blood) bridges geometry to textures. Instances share a prototype. Fields run on the GPU. [Creative benchmarks](docs/benchmarks.md) show what the current model can express.
- The app uses Blood’s native UI package and calls [Metal](metal.blood) through Blood interop. [Metal shader source](shader.blood) is embedded in Blood. There is no separate native shim.
- Working textures are 1728 × 1080. A scene supports 64 draws, 12 million submitted vertices, 16 deformations per draw, 32 nodes per field chain and 32 post passes (12 for MCP edits). Use one active Output per board. This preview focuses on live visuals. It has no general mesh editor, video export panel or custom code loader.

```sh
make check                 # blood check, blood lint, blood test
blood build -o vessel
make package               # verified arm64 archive and checksum in .build/
```

Blood is pre-alpha. Check the [locked dependencies](package.lock) and rerun the [verification suite](docs/verification.md) before changing the pin. The [original spec](docs/spec.md) and [initial spike](docs/m0-findings.md) document the project’s starting point.

Vessel’s code is [MIT licensed](LICENSE). The 48 embedded Central icons have [separate terms](docs/icons.md). Builds need no key. Check the license or replace that artwork for an independent product.
