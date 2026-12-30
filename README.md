# Vessel

**The everything visualizer.** Wire bass to the height of a bouncing sphere, turn your CPU history into a landscape, or make a red light come on when a coding agent needs you.

Vessel is an open-source motion graphics editor for Apple Silicon Macs. Its native window, graph, audio analysis and renderer are written in [Blood](https://github.com/anomalyco/blood). You can make a patch by hand or give a reference image to an agent and review its work on the canvas.

[Download for Apple Silicon](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.2/Vessel-macOS-arm64.zip) · [Watch the 24-second film](https://mubarakmarafa.github.io/vessel/launch.mp4) · [Visit the site](https://mubarakmarafa.github.io/vessel/) · [Browse the patches](examples/)

![Vellum in the native editor. Red cables connect a wave and a ribbon to a stack of cream and coral folds.](docs/editor.png)

Open **Examples → Vellum** and choose **Audio → Test bands**. Watch the folds tilt on the kick. Switch to **System audio** to use music playing on your Mac. Click **Pop out** on Output to leave the picture running in its own window while you work.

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

`make run` builds, signs locally and opens `Vessel.app`. Quit an older copy before rebuilding it. The [preview zip and checksum](https://github.com/mubarakmarafa/vessel/releases/tag/v0.1.0-preview.2) are available separately. The app is ad hoc signed and has no Apple notarization. Gatekeeper may block a downloaded build. Keep the bundle for system audio. For a quick development run, use `blood build -o vessel && ./vessel examples/Torque.vessel`.

## Pick something to watch

Hover over one of the nine examples for a silent preview. Each opens as an editable board with two short notes. Double-click a group header to see what's inside.

![Nine examples in the gallery, from folded ribbons and porcelain to a tiled landscape.](docs/examples.png)

| Start with | Try this |
| --- | --- |
| [Vellum](examples/Vellum.vessel) | Lower Width on Ribbon to let light through the folds. |
| [Iris](examples/Iris.vessel) | Follow a frequency around the rim. Bass opens the center and treble swells the tips. |
| [Porcelain](examples/Porcelain.vessel) | Change Speed on Glaze to let the colors drift out of step with the sculpture. |
| [Torque](examples/Torque.vessel) | Raise Bass lift on Fin array to push the fins apart. |
| [Loom](examples/Loom.vessel) | Choose **☰ → Agent activity → Try demo**. Work twists the coral threads. Generated tokens lift the gold. |
| [Spectrum](examples/Spectrum.vessel) | Swap the three audio cables. The ring of 896 spheres expands, folds and scatters. |
| [Keystroke](examples/Keystroke.vessel) | Enable **Count typing…** and type in another app. The petals respond to the number of presses. Vessel never reads the characters. |
| [Topograph](examples/Topograph.vessel) | Connect a public GitHub repository. New activity lifts the columns. |
| [Cardinal](examples/Cardinal.vessel) | [Connect an agent](docs/agent-activity.md) and watch each tool call light up a sheet of particles. |

Every connection is yours to change. Drag a signal to more than one control or swap a source without rebuilding the scene. **Test bands** is silent. System audio, typing, agent activity, data feeds and MCP are opt-in. [How live inputs work](docs/reactivity.md)

The [archive](examples/archive/) keeps the older projects, including [Pulse](examples/archive/Pulse.vessel) for CPU and memory and [Prism](examples/archive/Prism.vessel) for [local JSON data](docs/reactivity.md#watch-a-local-json-file). Open the files with **⌘O**.

## Make a patch

Start a new board with **⌘N**. Press **Tab**, type **Cube** and press Return. Drag from its output into empty space and choose **Render**. Repeat with the Texture socket and choose **Output**. You now have a small scene you can orbit, light and edit.

For a field of spheres, wire **Grid → Instance on Points → Render → Output**. Feed **Ico Sphere** into **Instance**, then connect **Bass** to **Scale**. Start **Test bands**, move the wire to **Midrange**, and try a different primitive. [Spheres](examples/archive/Spheres.vessel) adds a wave that changes the size at each point.

To keep the spheres visible between beats, put **Map Range** between **Bass** and **Scale**, as in the [cable demo](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.2/Vessel-cables.mp4). It maps −1…1 to your chosen size range, so silence lands at the midpoint.

| Action | Shortcut or gesture |
| --- | --- |
| Add or find a node | Tab or double-click empty space |
| Leave a note | N or search for Note. Double-click the card or select it and press Return to edit |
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
| Move Output into its own window | **Pop out** or ⇧⌘P. Resize it or use ⌥⌘P to keep it on top |
| Return the picture to the board | Click **Bring back** or close the viewer with ⌘W |
| Open agent access | ⌘K. Tab between options and press Return to select |
| Undo or redo | ⌘Z, ⇧⌘Z |
| Open or save as | ⌘O, ⌘S |

[Groups](docs/groups.md) can expose just the controls you want to perform with. Drag a header and the cables follow with a little slack. At rest they hold their shape. A change in a live input sends light along its route to Output. Toggle **Signal flow** or open **Timing** from ☰.

A `.vessel` file is editable JSON. It keeps the patch, layout, notes, camera, groups and pins. Vessel saves a recovery copy after edits in `~/Library/Application Support/Vessel`. Use **☰ → Recent projects** to recover work. Save a named file with ⌘S to keep or share it.

## Build from a reference with Claude Code or Codex

Press **⌘K**, choose **Observe → Build from reference**, and copy the prompt for your host. Paste it with an image and a direction like this one.

> Build a little brass percussion instrument from this picture. Make the red beads jump on the beat. Leave me controls for bounce height and tempo. Show me the graph and offer your best version for review.

On a blank board, watch the nodes appear and wire themselves together as the agent sends previews. On an existing board choose **Watch build**. The draft stays separate until you choose **Review edit** and apply it. Applying a draft takes one undo step. You can keep **Observe** on throughout. **Patch** separately allows direct edits by local clients.

[Set up MCP](docs/mcp.md) · [See the reference experiments](docs/reference/README.md) · [Connect agent activity as an input](docs/agent-activity.md)

## Under the hood

- **81 node types** cover geometry, fields, materials, signals, compositing and notes. [Render](scene.blood) bridges geometry to textures. Instances share a prototype. Fields run on the GPU. [Creative benchmarks](docs/benchmarks.md) show what the current model can express.
- The app uses Blood’s native UI package and calls [Metal](metal.blood) through Blood interop. [Metal shader source](shader.blood) is embedded in Blood. There is no separate native shim.
- Metal uses [4× multisampling](coverage.blood) for 3D surfaces when available, then composites at 1728 × 1080. The preview filters to the display size. Larger windows scale the picture up. The detached window shares the same render and feedback history.
- A scene supports 64 draws, 12 million submitted vertices, 16 deformations per draw, 32 nodes per field chain and 32 post passes (12 for MCP edits). Use one active Output per board. This preview focuses on live visuals. It has no general mesh editor, video export panel or custom code loader.

```sh
make check                 # blood check, blood lint, blood test
blood build -o vessel
make package               # verified arm64 archive and checksum in .build/
```

Blood is pre-alpha. Check the [locked dependencies](package.lock) and rerun the [preview checks](docs/preview-2.md) before changing the pin. The [original spec](docs/spec.md) and [initial spike](docs/m0-findings.md) document the project’s starting point.

Vessel’s code is [MIT licensed](LICENSE). The 48 embedded Central icons have [separate terms](docs/icons.md). Builds need no key. Check the license or replace that artwork for an independent product.
