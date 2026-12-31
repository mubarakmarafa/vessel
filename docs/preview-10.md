# Preview 10 · Paper, light and live wallpapers

[Download Vessel for Apple Silicon](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.10/Vessel-macOS-arm64.zip) · [All release files](https://github.com/mubarakmarafa/vessel/releases/tag/v0.1.0-preview.10)

Open **Examples → Quill**, then **Audio → Test bands**. Look at the edges of the yellow and red strips. A note pushes the paper along a fixed spiral. The tail follows it round the bend. Press **⌘I** and pull **Reach** down to see the gaps travel.

[![Quill, five groups of rolled paper on an ivory ground](quill.png)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.10/Quill.mp4)

[Watch the silent study](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.10/Quill.mp4) · [Open the editable board](../examples/Quill.vessel)

## Trim Curve

A Trim Curve node cuts a visible interval out of an existing curve. Edit the upstream curve at any time. An extrusion follows the original path even when the trim crosses a seam.

```text
SVG Path ───────────────→ Trim Curve → Ribbon → Solidify → Set Material → Render → Output
                              ↑
Frequency Band → Control ─── Speed
```

Swap SVG Path for Spline, Helix or Arc. Use Curve Tube for a round section. An SVG Path represents one contour. Give each strip its own path and Trim node for independent motion. Length is measured in the input curve's local coordinates before later transforms.

| Gesture | Settings |
| --- | --- |
| Draw a line | Clamp, Speed 0, Length 0, Start 0. Connect Scene Time to End. At 100% a pass takes eight seconds. |
| Erase it | Hold End at 100% and drive Start from 0 to 100%. For independent head and tail motion use two signals and leave Length unplugged at 0. |
| Travel | Choose Wrap. Try End 70%, Length 38%, Speed 14%/s. A negative speed reverses direction. A full-length stroke without taper can look stationary. |
| Bounce | Choose Ping-pong and a length below 100%. The visible interval reverses at each limit. |
| Chase another strip | Stagger Phase across strips. Drag Offset to move the segment along the path. Phase describes a whole playback cycle, Offset a fraction of the path. |
| Soften the ends | Add a few percent of Feather for a taper. At zero, Solidify and Curve Tube close the cut ends at full thickness. |

**Length takes precedence over Start** when positive or wired. A zero arriving through a Length cable hides the strip. Wrap splits an interval across the two ends of an open path and caps both pieces. It never draws a chord between the endpoints.

### Make music propel the paper

Connect a Frequency Band through a Control to Speed. Set a signed, nonzero speed on the Trim node. The signal multiplies that speed. Set the Control's rest above zero for drift between notes, or choose zero to let it coast to a stop. For a changing length, send a different band into Length. The same lanes accept Microphone, Spectrum, Scene Time, controls and compatible fields. Fields are sampled once per curve. Spectrum and Index use the stable order of Trim nodes.

In Quill, **Undertone** samples 70–235 Hz, **Pulse** 240–990 Hz and **Breeze** 1,000–3,400 Hz. **Reach** uses 1,350–7,800 Hz. Each of the 22 Bézier strips has a different combination of speed and phase. Double-click **Marigold** to edit one. All four performance controls are pinned.

Live motion integrates velocity into a separate distance for each Trim node. An accelerating signal uses a 65 ms time constant and a decelerating one uses 180 ms. A loud note changes the rate of travel without teleporting the paper. Pausing holds the playhead. Rewinding resets accumulated motion. A saved board contains the recipe. Past audio isn't recorded, so a [single frame requested by an agent](mcp.md#travel-lighting-and-local-signals) assumes the sampled speed was held from time zero.

Blood caches cumulative lengths with up to 2,048 intervals per path. The embedded Metal shader maps the requested distance back to the original curve, evaluates its position and tangent, and builds the visible geometry. This is a numerical approximation. Extremely short details on a long path can still stress the sampling budget. See [motion](../trim_motion.blood), [arc maps](../trim_geometry.blood) and [Metal](../trim_shader.blood).

## Lightwell

[![Rays of amber, lime and blue light refracting onto a dark plane](lightwell.png)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.10/Lightwell.mp4)

[Watch the silent study](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.10/Lightwell.mp4) · [Open the editable board](../examples/Lightwell.vessel)

Move the cursor horizontally to steer the light. **Swell** sends low frequencies to Ripples. Adjust **Halo** and **Light** for the final glow and exposure. Try replacing the built-in waves with a scalar field on Height. Turn down Dispersion to bring the colours together or Scattering to fade the shafts.

Caustics emits a Texture. Wire it to Output, or use Composite to place it behind another Render. The [Metal pass](../caustics_shader.blood) follows light through a moving height field, concentrating it on a flat surface and sampling the same rays in the air. It currently models one light and one receiving plane. Arbitrary glass meshes and general light transport are outside this model. The experiment grew out of [Mykhailo Moroz’s work on caustics](https://x.com/michael_moroz_/status/2138224635212620226).

## Use a board outside the editor

- [Blue Hour](reference/Blue-Hour.vessel) is a bonus remix of After Hours. A single **Appearance** input drives the sky and the room. Try Light and Dark, then select **Follow Mac**.
- [Make a player](players.md) saves a self-contained window or a click-through live wallpaper. A copied prompt can ask Codex or Claude to make a custom icon and sign a local build. No connection to the live editor is needed.
- [WebSocket](reactivity.md#send-live-data-over-websocket) accepts up to eight normalized channels from one sender on this Mac. Listening is opt-in.

## Editing and saving

- Drag values horizontally at any canvas zoom. Hold **Option** for precision or **Command** to move faster. Double-click for exact entry or a list of choices. Return commits and Esc cancels. Frequency values use a logarithmic scale. A pinned control keeps its grip position as you drag.
- The thirteen example tiles scroll. Use the arrow keys to browse and Return to open a board.
- The first **⌘S** suggests a project name and saves a portable file. Subsequent saves update that same file during this session. **⇧⌘S** picks a different destination. If the file changed on disk, Vessel asks for a new copy.
- **⌘J** opens the local project library and its version history. Opening a file in Finder or with **⌘O** starts a working copy. Autosave stays in the library. Save a portable copy again to choose the destination for that session. Keep your originals when upgrading.
- **Watch** turns red as a draft arrives and pulses briefly. It respects Reduce Motion. Check **Accept edit** before adopting a proposal, or return to the live board with Esc.

## Verification

Measured on an M4 Mac mini running macOS 27.2.1 with Blood 0.0.26. Quill contains 22 independent extruded curves and one backing sheet. The app extracted from the notarized download averaged **59.99 fps** over 2,700 frames with audio off. Nine consecutive 300-frame samples spanned the editor and Present. An earlier signed candidate averaged 59.70 fps over the same workload. A separate instrumented run with Test bands averaged **59.87 fps** over 2,700 frames. The native live test used a 1360 × 790 window. These averages include occasional missed refreshes.

The following timings isolate Metal scene work at 1728 × 1080, with fixed inputs and 20 warm-up frames followed by 180 frames across eight seconds. They exclude the editor and display. The last column counts frames over 16.67 ms.

| Scene | Median | p95 | Over budget |
| --- | ---: | ---: | ---: |
| Quill · 4× MSAA and shadows | 9.98 ms | 13.12 ms | 2 / 180 |
| Lightwell | 6.61 ms | 10.43 ms | 0 / 180 |
| Blue Hour | 9.90 ms | 12.52 ms | 0 / 180 |

```sh
./vessel benchmark --json examples/Quill.vessel
./vessel benchmark --json examples/Lightwell.vessel
./vessel benchmark --json docs/reference/Blue-Hour.vessel
```

The release passed the Blood check, lint, 350 tests, 41 targeted AddressSanitizer tests and a native build. The extracted zip passed the code signature, stapled ticket and macOS distribution checks. An MCP client assembled the trim lesson on a blank board and verified that preview and applied output matched. An upgrade check compared all 11 Preview 9 boards plus one custom remix, including connections, groups and pinned values.

**What still needs hands-on testing.** The Mac was locked during QA. The native Save panel opened. Automated tests supplied the destination separately and verified naming, writes, reopening, conflict handling and player creation. They did not complete a human save through that panel. Appearance tests used process-local AppKit overrides for both appearances and both increased-contrast variants. A wallpaper opened at 1920 × 1080 below the icon layer. The locked desktop reported full occlusion. With visibility simulated, the renderer ran at 30 fps, paused and resumed, and returned to a normal window. Behaviour across unlocked Spaces, additional displays and real battery transitions needs a MacBook check.
