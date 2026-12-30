# Vessel 0.1 preview 2

[Download for Apple Silicon](https://github.com/mubarakmarafa/vessel/releases/tag/v0.1.0-preview.2) · [Watch a cable settle](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.2/Vessel-cables.mp4) · [Previous measurements](verification.md)

## Try it in a minute

1. Open **Examples → Spectrum** and choose **Audio → Test bands**. This silent input auditions bass, midrange and treble in turn. Each band moves a different part of the form. Follow the red light to the input it drives.
2. Drag a node by its header and stop quickly. The ends stay on their sockets. Longer spans hang lower. The middle trails the drag, rebounds and settles. Moving the camera or hovering leaves the shape alone.
3. Press **N** on some empty canvas. Give the note a title, use Tab for the body, then Return to commit. Double-click to edit.
4. Click **Pop out** on Output. Resize the viewer or use **⌥⌘P** to keep it above other windows. **⌘P** pauses the shared picture. Close the viewer to put the frame back on the board.

The [cable clip](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.2/Vessel-cables.mp4) uses a scripted pointer and the app’s Blood canvas and Metal renderer. The patch is a grid of 11 × 7 Ico Spheres. Bass runs through Map Range into Scale. A 425 ms release keeps the response visible between pulses. The input is synthetic and the clip is silent.

## Native editor timings

Apple M4 Mac mini · macOS 27.2.1 (26B131) · 60 Hz display · Blood 0.0.26 (#26b18274) · Xcode 27.3

Each scene ran in a fresh process from the extracted arm64 app, with a separate home directory and its 1360 × 790 editor and Output visible. External inputs stayed off. Pulse reads CPU and memory locally. We let the first 300 frames warm up, then summed the elapsed nanoseconds from the next three 300-frame reports. Each row covers 900 frames.

| Patch | Reported sites | Seconds | Mean ms/frame | Mean fps |
| --- | ---: | ---: | ---: | ---: |
| [Vellum](../examples/Vellum.vessel) | 28 | 14.999340 | 16.666 | 60.00 |
| [Iris](../examples/Iris.vessel) | 577 | 15.000259 | 16.667 | 60.00 |
| [Porcelain](../examples/Porcelain.vessel) | 25 | 15.001043 | 16.668 | 60.00 |
| [Torque](../examples/Torque.vessel) | 126 | 14.999721 | 16.666 | 60.00 |
| [Loom](../examples/archive/Loom.vessel) | 46 | 14.993608 | 16.660 | 60.03 |
| [Spectrum](../examples/Spectrum.vessel) | 896 | 14.999583 | 16.666 | 60.00 |
| [Keystroke](../examples/Keystroke.vessel) | 164,000 | 14.998123 | 16.665 | 60.01 |
| [Topograph](../examples/Topograph.vessel) | 3,600 | 15.000626 | 16.667 | 60.00 |
| [Cardinal](../examples/Cardinal.vessel) | 351,000 | 14.999156 | 16.666 | 60.00 |
| [Pulse](../examples/archive/Pulse.vessel) | 50,000 | 14.999814 | 16.666 | 60.00 |

These are application frame intervals. They include the editor and display pacing. The counter measures submission, so a value just above 60 can reflect timer alignment. It cannot tell us GPU time, individual frame latency or whether the display presented every frame. Sites are the instance counts reported by the patch. One sphere and one particle have very different costs.

To repeat, run the extracted app from a terminal beside a checkout of this tag. Leave the editor visible and record the reports printed to the terminal.

```sh
./Vessel.app/Contents/MacOS/vessel examples/Torque.vessel
```

## Geometry up close

These two 240 × 150 crops come from the same 1728 × 1080 frame of [Torque](../examples/Torque.vessel). Look at the diagonal highlights along the fins. The default render matched the four-sample version byte for byte.

| One sample | Four samples |
| --- | --- |
| ![Stepped edges on a group of red fins](reference/torque-1x.png) | ![Smoother silhouettes on the same fins](reference/torque-4x.png) |

## Image and interaction checks

- **Edges.** The [Metal pass](../coverage.blood) resolves 3D coverage in linear color before post-processing. Vessel requests 4× and falls back to 2× or a single sample. Particle-only scenes skip the multisample targets. [Preview filtering](../presentation.blood) uses the physical display size. The working image stays at 1728 × 1080. A larger window scales it up.
- **Round surfaces.** New Ico Spheres start at subdivision 4. Levels 1–5 make 20, 80, 320, 1,280 and 5,120 faces per instance. Existing patches retain their detail. Increase subdivisions if a silhouette still has visible facets.
- **Cables.** [Tests](../cable_tests.blood) compare the spring at 30, 60 and 120 Hz, check the return path in narrow gaps, and verify that the light stays centered on the moving cable. [Gallery tests](../gallery_tests.blood) sample folded routes against unrelated cards, including the two notes on each featured board.
- **Viewer.** Moved Output into a second native window, pinned it, paused and resized it. Alternating between two sizes gave the same paused image on all seven visits to each size. Closing the viewer restores the same graph. Both windows share one render and feedback history.
- **Live proposal.** In an isolated app on **Observe**, an MCP client sent three builds and one review request. The draft grew from three to six to seven nodes. The editor’s graph stayed at revision 1. Applying all 13 operations advanced to revision 2 without replaying the finished draft. One Undo restored the empty board at revision 3.
- **Project checks.** The MCP SDK opened temporary copies of all nine featured projects and 21 archived ones, checked diagnostics and rendered a board (1920 × 1200) and frame (864 × 540). Moving Output and moving it back restored each graph and the exact same PNG. At 0.72 s, raising each represented signal from zero to full scale in isolation changed pixels in 43 of 43 comparisons. We counted a change when any RGB channel differed by more than 8 out of 255. Separate checks covered Unicode notes, failed transactions and stale revisions.

These signal checks exercised simulated inputs. Capture permissions and live services still depend on your Mac. The [Claude Code and Codex trials](reference/README.md) are from the earlier build. This pass used a scripted MCP client against the packaged app.

## Build checks

```sh
blood pkg fetch
blood check
blood lint
BLOOD_NO_VERDICT_CACHE=1 blood test
blood build -o vessel
BLOOD_NO_VERDICT_CACHE=1 blood test --release --asan
make package
```

All 225 tests passed in each configuration. Lint returned zero findings. The archive is ad hoc signed and has no Apple notarization. The packaging step extracts it, verifies the bundle signature and resources and checks its SHA-256 digest.
