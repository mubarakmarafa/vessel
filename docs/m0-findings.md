# M0 findings · 29 December 2026

**Conditional go for renderer work. Keep the editor decision open.** A small custom canvas alongside a live preview ran at approximately 60 fps. The full editor workload and sub-two-second edit-to-visible reload are both unproven. Recheck both before committing to M2.

## Measured in the native window

[Window capture](m0-proof.png) · Apple M4 Mac mini, arm64, macOS 27.2.1 (26B131), 1920 × 1080 main display at 60 Hz. Xcode 27.3 (27C47), CLT 26.5.0.0.1777544298, gh 2.97.0. Installed Blood 0.0.26 (#26b18274, store #33f2e756) via the official installer. The lockfile resolves ten dependencies from [v0.0.26](https://github.com/anomalyco/blood/tree/5e39bf1df33b6f948a10ad29dc8060682bf0233d). Verified fetch, check, lint (zero findings) and arm64 build again in a clean source directory.

## Direct Metal from Blood

The original 65-line Objective-C adapter has been removed. The renderer uses `extern service`, `@objc_class` and `@objc` to call Apple frameworks. The manifest lists the permitted selectors. A linear renderer owns the device, queue, pipelines and textures. Each frame drains its own autorelease pool. The app still depends on Apple's Objective-C runtime, Blood's native UI package and Metal Shading Language for GPU code.

With the same 50,000 instances and 1728 × 1080 textures, the direct Blood implementation submitted **1,800 frames in 30.016502583 s (59.97 fps, 16.68 ms/frame)**. This was a fresh launch without memory inspection. Following the same procedure as the baseline, the first 300 frames took 5.324194709 s and were excluded. The next six consecutive batches of 300 frames took these times in nanoseconds.

```text
5016297791
5000686334
4999589000
4999714041
5000077875
5000137542
```

In a separate diagnostic run, two vmmap snapshots showed a 172.6 MB physical footprint and seven IOSurfaces each. That short check cannot rule out leaks. Batches that overlapped inspection fell to 41.7 and 28.7 fps. ⌘P exposed Resume and Esc closed the window.

## Original adapter baseline (48be11f)

Follow the [README](../README.md), leave the 896 × 640 window visible and playing, discard the first 300 frames, then sum the next six terminal samples. At 50,000 instances, **1,800 frames / 30.017421584 s = 59.97 fps**, or **16.68 ms/frame**. Warm-up was 5.022072958 s. Subsequent consecutive 300-frame durations in nanoseconds were

```text
4999743709
5000174833
4999992333
4999915292
5016993792
5000601625
```

The monotonic wall clock includes event polling, shader execution, waiting for Metal completion, UI drawing and presentation submission. We count nonzero returns from the Mac host's present call. Early unpaced attempts counted up to 87.9 loops/s on a 60 Hz display. The final loop waits for host events with a 30 ms timeout and excludes zero returns. This measures submission throughput. It cannot establish exact display scanout, GPU-only time or worst-case latency. One batch rounded to 59.8 fps. A strict uninterrupted 60 fps guarantee remains open.

## What ran

- Blood opens a real `ui.Window`, draws a Bézier wire with two sockets via `v.canvas`, and shows an external texture inside `v.image`. The layout is fixed for this experiment. A dense graph with hit testing, dragging and many labels remains unmeasured.
- In a development build, macOS System Events sent Tab, selected the name and typed “Spiral test”. Accessibility returned that value and exposed the labels, field and Pause button. ⌘P changed the accessible button name to Resume. The wire has no graph semantics. VoiceOver speech, IME composition and keyboard-only patching remain unverified.
- One instanced point draw uses the instance ID and time for position, displacement, size and colour. A compute kernel combines radial distortion, twelve glare taps, prior-frame feedback and grain. Both stages use 1728 × 1080 RGBA16Float textures. No per-point CPU loop or pixel readback. This tests the effects together in one pass. Three independent compositing nodes and production bloom may cost more.
- The [Blood renderer](../metal.blood) compiles the [embedded MSL](../shader.blood), allocates textures, encodes the two stages and waits for completion before sharing the result via `Window.bind_external`. A fresh output each frame keeps previous images immutable while UI reads them. Revisit allocation and queue synchronisation before pooling textures. Feedback is frame-dependent and the first frame samples the field as history.

## Why Metal

The pinned [UI documentation](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/ui) limits a canvas to 256 strokes and 128 triangles. Its public vector API lacks an instanced draw. [pkg/gpu](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/gpu) supplies contracts and a non-rasterising simulator. Its hardware backend is external. The Mac UI host exposes Metal texture binding, while the Linux host uses wgpu. No runnable WGSL Mac driver was found in those packages. This was a source review, with no WGSL speed comparison. Use Metal for this spike.

## Reload experiment

A warm full-app build after an edit took 3.52 s before launch, already over the two-second goal. In a temporary standalone Blood package I exported a single `drift(x: f32) -> f32` function with `@export("drift")`, changed its multiplier from 2 to 3 through 7, and built each edit with `blood build vesselprobe --emit cdylib -o testN.dylib`. A temporary Python ctypes harness loaded each distinct file in one process and called it with 2. Results were 6, 8, 10, 12 and 14. Write through first result took 0.613, 0.540, 0.612, 0.588 and 0.678 s. This exercises native compilation and loading only. It excludes Vessel integration, state migration, validation and display.

Prefer a separate native module experiment next for trusted code. Blood also documents `--export-rt` with `--emit dylib --state-type`, which I only read about. The wasm32-unknown-unknown build stopped at “could not start wasm-ld”. No WASM runtime or sandbox was tested. MCP and real agent-host interoperability are deferred to M3.
