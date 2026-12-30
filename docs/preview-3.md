# Vessel 0.1 preview 3

[Download for Apple Silicon](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.3.1/Vessel-macOS-arm64.zip) · [Release assets and checksum](https://github.com/mubarakmarafa/vessel/releases/tag/v0.1.0-preview.3.1) · [Watch the cables](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.3.1/Vessel-cables.mp4)

## Try it in a minute

1. Open **Examples → Alpenglow**. Press **⌘I** to change the sun and peaks. Click **Pop out**, then hover in the upper right to play the same sliders. A drag in either window takes one undo step.
2. Open **Vellum**, choose **Audio → Test bands** and press **⌘T**. Watch the trail on the grid. The dots hold their peak for 120 ms, then ease back over 580 ms. **☰ → Signal flow** turns automatic pulses off.
3. Press **F** to present in the current window. **⇧F** switches Fill and Fit. Add **Aspect Ratio** before Output for a fixed composition. Fill crops edges to cover the available space. Fit preserves the entire composition.
4. Press **L** and draw around a few nodes. **Shift** adds to a selection, **⌘G** groups it, **⌘Return** folds it. An open frame looks for space without disturbing its neighbors. Some dense graphs still need hand placement. **⌘2** zooms to the selected group.
5. Try **Remix ↗** on an example. [From sunset to moonlight](remix.md) follows a 73-operation proposal through preview, review, apply and undo.

## Metal and image quality

| Vellum · previous shadows | Same moment · updated shadows |
| --- | --- |
| ![Stepped shadow edge](reference/shadow-before.png) | ![Smoother shadow on the same ribbon](reference/shadow-after.png) |

These are unscaled crops of 1728 × 1080 renders at 2.5 s. The key light now uses a 4096² 16-bit depth map and a weighted 11 × 11 filter assembled from 36 hardware-filtered depth lookups. A local depth gradient compensates for the slope of the surface. The shadow texture uses 32 MiB per renderer, up from 9 MiB. Mesh edges use 4× MSAA where supported, with a 2× or single-sample fallback. The dot wake keeps one 32-byte record per grid cell in private GPU memory and stops drawing when it fades. The app uses Blood with embedded Metal shaders and no extra native shim.

We followed the green-channel crossing at 123/255 on the lower ribbon in columns 690–1150, rows 880–1059. After subtracting the smooth curve with a local quadratic fit over 33 pixels, residual variation fell from 0.298 px to 0.070 px. Median transition width between levels 96 and 151 also fell, from 6.54 px to 5.38 px. The shadow-off images were identical. This is one edge, one frame. A [Metal regression test](../shadow_tests.blood) checks the visible step at preview size.

## Native app measurements

### Preview 3.1 · stable bevels

Preview 3 could show a few different edge pixels on a repeat render. The Metal shader now keeps roughness, reflectivity, light settings and shading mode constant across each triangle. On an M4 Mac mini, all 300 MCP snapshots of Topograph at 0.72 s produced identical PNGs. Another 300 matched each other with the post stack bypassed. This checks repeatability on one device. GPU arithmetic can differ across hardware.

We opened the downloaded build in a native window, checked it through MCP and matched all 75 output images to the source build byte for byte. With two other Vessel windows running on the mini, preview 3.1 averaged 57.51 fps in Topograph, 58.57 in Vellum, 56.02 in Loom and 60.00 in Torque. Each run used 300 warm-up frames and 900 measured submissions. Concurrent windows share GPU time.

### Preview 3 gallery run

The tables below cover the original preview 3 run. Both builds use the same sample count, camera resolution and shadow filter.

Apple M4 Mac mini, macOS 27.2.1 (26B131), 60 Hz display, Blood 0.0.26 (#26b18274), Xcode 27.3. The extracted arm64 app showed the 1360 × 790 editor and live Output. Each run discarded 300 frames, then timed three consecutive batches of 300 submissions. Counts describe candidate sites, so they do not measure the number of vertices or pixels shaded. These are submission averages and include editor work and display pacing. Individual frames can miss the display deadline. This test did not measure a MacBook or a 120 Hz display.

| Scene | Sites | Seconds for 900 | Mean ms/frame | Mean fps |
| --- | ---: | ---: | ---: | ---: |
| [Vellum](../examples/Vellum.vessel) | 28 | 14.999559 | 16.666 | 60.00 |
| [Iris](../examples/Iris.vessel) | 577 | 15.000413 | 16.667 | 60.00 |
| [Alpenglow](../examples/Alpenglow.vessel) | 114 | 15.062826 | 16.736 | 59.75 |
| [Porcelain](../examples/Porcelain.vessel) | 25 | 14.999794 | 16.666 | 60.00 |
| [Torque](../examples/Torque.vessel) | 126 | 15.000415 | 16.667 | 60.00 |
| [Loom](../examples/archive/Loom.vessel) | 46 | 14.999981 | 16.667 | 60.00 |
| [Spectrum](../examples/Spectrum.vessel) | 896 | 14.999711 | 16.666 | 60.00 |
| [Keystroke](../examples/Keystroke.vessel) | 164,000 | 14.999829 | 16.666 | 60.00 |
| [Topograph](../examples/Topograph.vessel) | 3,600 | 14.999417 | 16.666 | 60.00 |
| [Cardinal](../examples/Cardinal.vessel) | 351,000 | 15.000217 | 16.667 | 60.00 |
| [Pulse](../examples/archive/Pulse.vessel) | 50,000 | 15.074882 | 16.750 | 59.70 |

In a separate stress run we restarted Trace after every traversal. Loom, Iris, Vellum and Alpenglow each averaged 60.00 fps rounded to two decimals over 900 submissions with the dot wake enabled. Before adding the wake the same four averaged 59.92–60.00 fps. That small difference is within run-to-run variation.

## GPU budget

We measured the scene command buffer with Metal’s GPU start and end timestamps. Two sweeps of 180 frames per scene, each after 20 warm-ups, alternated the order of the two renderers. Time stepped through eight seconds at 1728 × 1080 with live inputs off. The scene includes post-processing. Editor drawing, graph planning, window scaling and display wait are outside these timestamps.

| Scene | Previous shadows, 4× median | New renderer, 1× median | New renderer, 4× median | New renderer, 4× p95 |
| --- | ---: | ---: | ---: | ---: |
| Vellum | 8.82 ms | 8.43 ms | 8.69 ms | 11.46 ms |
| Loom | 11.93 ms | 11.01 ms | 12.54 ms | 15.79 ms |
| Spectrum | 7.60 ms | 7.30 ms | 7.80 ms | 10.08 ms |
| Torque | 4.21 ms | 4.30 ms | 4.27 ms | 7.45 ms |
| Porcelain | 6.11 ms | 5.82 ms | 6.28 ms | 9.87 ms |
| Alpenglow | 8.79 ms | 5.86 ms | 9.38 ms | 12.96 ms |
| Iris | 3.24 ms | 3.10 ms | 3.25 ms | 5.77 ms |

Alpenglow and Iris have shadow strength zero. With shadows disabled on Vellum, 4× took 7.70 ms at the median. A 60 Hz frame has 16.67 ms available. Loom leaves little room in its slower frames. Test on your Mac with the included command. Each invocation runs a single sweep.

```sh
./vessel benchmark
./vessel benchmark Vellum
./vessel benchmark Vellum --no-shadows
./vessel benchmark examples/Vellum.vessel --no-msaa
```

For the installed app use `/Applications/Vessel.app/Contents/MacOS/vessel` in place of `./vessel`. A file benchmark leaves the project alone and never starts system capture.

## Verification

- The pinned toolchain passed check, lint, build and 258 tests in both normal and release AddressSanitizer runs. The archive passed its SHA-256 and strict code signature checks. This is a locally signed preview without Apple notarization.
- An MCP SDK client opened all 31 project files in isolated copies, checked diagnostics, rendered Output and board, compared 44 source changes, moved and restored each Output and verified that original files were unchanged. Synthetic levels tested signal response. We also checked all 32 example Controls at 15% and 95%, and all seven framing presets.
- Native checks covered lasso selection, presentation within the same window, detached controls, hover while paused, proposal review and undo. [The color review](colour.md) covers the gallery. End-to-end system audio was previously confirmed by the user on a MacBook. This round used deterministic test input on the mini.
