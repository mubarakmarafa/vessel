# Vessel preview verification · 30 December 2026

Apple M4 Mac mini · macOS 27.2.1 (26B131) · 60 Hz display · Blood 0.0.26 (#26b18274) · Xcode 27.3. Measurements used the native application extracted from the arm64 preview archive.

## Window measurements

The 1360 × 790 editor and its live Output were visible together. The working textures were 1728 × 1080. Each sample uses the first six consecutive 300-frame reports for that scene. Total elapsed time includes editing overhead, presentation wait and any missed frames. Counts are candidate sites before selection. A sprite, a trail sample and a mesh instance can have very different costs.

| Scene | Sites | Frames | Seconds | Mean ms/frame | Mean fps |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Iris](../examples/Iris.vessel) · startup | 577 | 1,800 | 30.011998 | 16.67 | 59.98 |
| [Tidal Orbit](reference/TidalOrbit.vessel) · accepted Codex edit | 64 | 1,800 | 29.998887 | 16.67 | 60.00 |
| [Pulse](../examples/archive/Pulse.vessel) · CPU, RAM, Glare, Lens Distortion, Grain, Feedback | 50,000 | 1,800 | 30.065684 | 16.70 | 59.87 |
| [Beacon](../examples/archive/Beacon.vessel) · agent input check | 222 | 1,800 | 30.015373 | 16.68 | 59.97 |

These are average rates of successful window submissions. This test does not measure GPU execution time in isolation, ensure every frame hits its deadline or demonstrate 50,000 solid meshes. Pulse uses point sprites. The app stayed close to the original 60 fps target with a live editor and post effects.

Run `blood build -o vessel && ./vessel examples/archive/Pulse.vessel` in Terminal. Leave the window visible and play continuously. Divide 1,800 × 1,000,000,000 by the sum of six elapsed nanosecond counts. The timer resets when the scene changes.

<details>
<summary>Raw batches in nanoseconds</summary>

```text
Iris         5012941333 4999970708 4997827209 5001415541 5002742667 4997100292
Tidal Orbit  4998911583 5000017417 5000073291 4998998000 4999987750 5000899375
Pulse        4998898958 5000075500 5066446625 5000286750 4998975750 5001000917
Beacon       5000074625 5016212417 5000168333 4999878917 4999880792 4999157625
```

</details>

## Build and package

```sh
blood pkg fetch
blood check
blood lint
BLOOD_NO_VERDICT_CACHE=1 blood test
blood build -o vessel
BLOOD_NO_VERDICT_CACHE=1 blood test --release --asan
make package
```

All 194 tests passed in both runs. Lint returned zero findings. The package step extracts its own archive, verifies the code signature and resources, and checks the executable architecture and minimum OS. Both the Xcode asset catalog and the flattened fallback built. The preview uses a local ad hoc signature. Apple has not notarized it. Building from source is the most reliable way to run on another Mac.

## Image and input checks

- **Native editor.** Opened the example shelf, traced cables, edited group interfaces, changed inputs and reviewed live proposals in the app. Checked small-window layout, folded cards, reopening, one-step undo and graph rendering. The UI tests include a 960 × 540 layout. A physical trackpad and a complete VoiceOver session were outside this run.
- **Metal and MCP.** An external client using the official TypeScript SDK opened all 30 example files, including the two extra files outside the 28-tile picker, and eight [reference graphs](reference/README.md). Each produced an 864 × 540 Output and a 1920-wide board without missing inputs or renderer warnings. On disposable copies the client moved the active Output 19 points and back, then checked graph equality and a byte-identical render. The originals stayed intact.
- **Independent signals.** We rendered at 0.72 s with `simulate: {}` and again with one connected source at full strength, using twelve ones for Spectrum. We counted a pixel if any RGB channel changed by more than 8 out of 255. All 43 example and 11 reference pairs showed a difference. The minimum among the examples was 18,571 pixels for Beacon’s attention light. The same files each changed between 0.72 and 2.22 s with inputs quiet. These are synthetic comparisons. They exercise routing and rendering independently of sensor access.
- **Sound.** Generated PCM blocks exercise low, mid and high bands at multiple sample rates, onsets, the spectrum and envelopes. We checked Test bands and the monitor in the editor. Live system playback was confirmed separately by a user on a MacBook. This Mac mini run used no live system recording.
- **Agent activity.** Local Codex and Claude Code streaming sessions produced work transitions and reported 82 and 361 output tokens respectively. The Claude run also invoked a tool. We exercised Claude hooks in an isolated project and checked waiting, resumption and stop records with fixtures. Codex hook installation still requires trust in the host. The app reads events only from configured senders.
- **Reference creation.** Codex CLI 0.180.0 and Claude Code 2.1.358 interpreted stills, built graphs, inspected renders and iterated. In three live trials the clients used Observe and the native editor approved the final proposals. The accepted PNGs matched the offered PNGs byte for byte. See [inputs, outputs, limitations and editable files](reference/README.md).
- **Site and launch.** Checked the landing page in WebKit and Chromium at phone, landscape, tablet and desktop sizes. Checked poster-only reduced motion, play, pause, the film dialog, Escape and resuming the hero. The 24-second film has 1,440 frames at 60 fps and stereo AAC. Its inputs follow a fixed script. [How to reproduce the pictures](../tools/launch/README.md)

The [previous editor measurements](verification-2026-12-29.md) and [M0 notes](m0-findings.md) describe earlier versions of the app and their limits.
