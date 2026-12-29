# Native editor verification · 29 December 2026

Measurements used an Apple M4 Mac mini, macOS 27.2.1 (26B131), 60 Hz display, Blood 0.0.26 (#26b18274). The editor uses Blood’s native UI package and calls Metal directly from Blood. The shader source lives in the executable.

## Window measurements

The window was 1360 × 790 with the graph and Output visible. The working textures were 1728 × 1080. Each sample spans six consecutive batches of 300 successful window submissions. The app measures wall time with a monotonic clock. Frame time is elapsed time divided by frame count. These averages include the editor and presentation wait. They do not measure GPU time alone, individual frame latency or a minimum guaranteed rate.

| Scene | Work visible in the editor | Frames | Seconds | Mean ms/frame | Mean fps |
| --- | --- | ---: | ---: | ---: | ---: |
| [Pulse](pulse.png) | 50,000 point sprites, CPU and RAM, Glare, Lens Distortion, Grain, Feedback | 1,800 | 30.017411 | 16.68 | 59.97 |
| [Transit](transit.png) | 72 torus instances and one sphere, two draws, shadows, Glare, Chromatic Aberration, Vignette | 1,800 | 30.100070 | 16.72 | 59.80 |
| [Spectrum](spectrum.png) | 768 cubes, noise, colour ramp, shadows, Glare, silent band test | 1,800 | 29.999704 | 16.67 | 60.00 |

These are editor development measurements. Some Transit frames include tracing and taking window screenshots. The pinned controls were closed. Later UI refinements changed the control strip and the live ramp indicator. System audio was off. No result establishes 50,000 solid meshes at 60 fps.

To repeat, run `blood build -o vessel && ./vessel` in a terminal. Select an example and leave playback running. For Spectrum, choose **Audio off → Test bands**. Each 300-frame line reports the site count before Selection and elapsed nanoseconds. Use total frames × 1,000,000,000 divided by total nanoseconds. Switching patches, editing the scene, pausing and opening native panels restart the timer.

<details>
<summary>Raw sample durations in nanoseconds</summary>

```text
Pulse     5000227250 4999876583 5000040542 5000473791 4999403459 5017389500
Transit   5032873667 5016928166 5032919709 5016731083 5000603875 5000013458
Spectrum  4999209750 5000225458 4999837250 5000229042 4999968958 5000233584
```

</details>

## What ran

- **Build and tests.** Checked the pinned toolchain, build, lint and Blood tests, including AddressSanitizer and release configurations. Tests cover graph validation, input routing at different zoom levels, camera and material editing, undo, patch round trips, signals, icon rendering and MCP.
- **Native UI.** Exercised the on-canvas preview, fullscreen, pinned controls, colour editing, light direction and shadows, orbit, Shift-pan, cable changes, saving and reopening. Reviewed the palette and fitted graphs down to 960 × 540. Pinch maths and gesture grouping have automated coverage. A physical trackpad was not part of this run.
- **GPU.** Independent Metal probes exercised minimum, default and maximum topology for Mesh Line, Mesh Circle, Cylinder, Cone and Torus. Checked random and noise fields, Gaussian blur and neutral settings for the new effects. Rendered each primitive directly and as an instancing source. Verified that switching Blur and Exposure + Gamma changes the image and that resetting each effect restores the reference pixels. All seven example files produced PNGs with no missing inputs or renderer warnings.
- **Signals.** Fed generated PCM blocks to the audio callback at 44.1, 48 and 96 kHz. In each case 80 Hz, 1 kHz and 10 kHz drove the expected band. Used Test bands in the editor, rewired one output to several controls, saved and reopened the result. Changed a local JSON value while watching a sphere field. Connected GitHub Activity to the public Vessel repository and observed its first pulse and decay. A fixture tested subsequent commit changes. No live system audio was captured.
- **MCP.** The official TypeScript SDK exercised the eight tools, all 48 node descriptions, resources, prompts, file mode and native editor. Tested access off, read-only dry runs, rejected edits, invalid batches, revision conflicts and one-step undo. In isolated settings, Codex CLI 0.180.0’s app server executed two 35-operation transactions on a blank board. All four 864 × 540 PNGs at 0, 2, 4 and 6 seconds matched the built-in Transit patch byte for byte. Claude Code 2.1.358 reported the bundled stdio server connected. The host checks used scripted calls. Neither a model interpreting a reference nor an unscripted Claude editing session was tested.

The native recordings [show the two MCP transactions](agent.mp4) and [remap Bass while Spectrum plays](trace.mp4). The temporary test clients and GPU probes are external QA tools. Vessel builds without them.

The [original feasibility notes](m0-findings.md) describe the earlier spike. Custom Blood node loading, video export, a general mesh editor and full screen-reader verification remain outside this build.
