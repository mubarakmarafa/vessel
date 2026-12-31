# Preview 13 · Weather

[Download for Apple Silicon · 6.00 MB](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.13/Vessel-macOS-arm64.zip) · [SHA-256](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.13/Vessel-macOS-arm64.zip.sha256) · [Weather board](../examples/Weather.vessel) · [Soft Spectrum board](reference/Soft-Spectrum.vessel)

Preview 12 and earlier need one final manual update. **Save copies of your boards outside the app before quitting.** Use **⇧⌘S** in Preview 10 or later. Keep your originals until you’ve checked the new version. Future releases can be installed through **Vessel → Check for Updates…**. [Update and recovery guide](updates.md)

## A forecast for your Mac

Open **Examples → Weather**. Two live signals control a single sky. **CPU Load** feeds Smooth, then the cloud’s density and growth. **GPU Load** feeds a second Smooth, then Storm. Lower the CPU load and the cloud breaks up. Ease off the GPU and the rain clears.

| Light load | Heavy load |
| --- | --- |
| ![Sun over a small, translucent cloud](weather-sun.png) | ![Lightning and rain over a dense cloud](weather-storm.png) |

Both pictures use the same editable board and time. The inputs are simulated. [Reproduce the comparison through MCP](mcp.md#preview-the-weather).

- **Tune it for your Mac.** Let the scene settle and read the GPU meter. It measures the whole device, including Vessel. Set **Floor** just above your resting percentage. In Weather it starts at 50%. The meter stays raw. The outgoing signal runs from zero at Floor to full strength at 100% load, before Sensitivity.
- **Keep the rain and lose the flashes.** Set **Lightning** on Storm to **Off**. Storm is a silent texture effect. It works after Render on any scene. With Intensity at zero it leaves the image alone.
- **Change what brings the rain.** If the GPU meter says Off, the driver isn't publishing a reading. Swap GPU Load for Bass, Microphone or Control. Use **Audio → Test bands** to try bass without capture permissions.

## Keep the beat, lose the jumps

Open [Soft Spectrum](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.13/Soft-Spectrum.vessel), choose **Audio → Test bands**, then press **⌘I**. Drag **Settle** between 0, 320 and 800 ms. [See the comparison](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.13/Soft-Spectrum.mp4) with the direct signal on the left and 320 ms on the right. Both sides use the same 896 spheres and timed pulses.

**Smooth** eases one signal. Wire Bass → Smooth → a value socket and split off another cable directly from Bass to keep a flash on the beat. Start at 240 ms.

**Smooth Motion** follows the geometry. Place it between the last geometry node and Render. It can also smooth the sites feeding Instance on Points. At small zoom levels its card reads **Smooth 3D**. A GPU compute pass follows positions and size per instance, or positions per vertex on a single surface. Lighting, material and camera changes stay immediate. Keep point order and counts stable. For volumes, use Smooth on the input.

Settle is the time to cover 95% of a step from rest. Zero bypasses either node. The response preserves velocity as the target changes. Seeking backward or leaving a gap longer than a second starts fresh. An isolated render has no previous pose, so judge movement during playback. Very large meshes may exceed the 64 MiB history budget. Lower subdivisions or smooth one signal upstream.

## Checks on an M4 Mac mini

- Blood 0.0.26 passed check, lint, the native build and 383 tests. The Apple-notarized ZIP passed ticket validation, signature checks, Gatekeeper and `syspolicy_check distribution` after extraction.
- The MCP client opened 24 saved boards across two upgrade sets. Graphs, wires, exposed controls and custom reference frames matched without modifying the original files. It also rendered Weather at four combinations of CPU and GPU load, disabled lightning, inserted Smooth Motion into Spectrum and checked both edits after reopening.
- An isolated test copy ran Sparkle’s native update flow from a test build 15 to 16, restored a final edit after relaunch, and rejected a modified feed. The test harness activated the controls programmatically. Preview 12 itself has no updater.
- Metal timings below cover scene work, excluding the editor and video encoding. A test harness drove the bundled render code with scripted inputs. Each run measured 270 frames after 30 warm-up frames at 1728 × 1080. Other visualizers were active on this machine.

| Scene | Median | 95th percentile | Above 16.67 ms |
| --- | ---: | ---: | ---: |
| Soft Spectrum, 320 ms, first run | 8.40 ms | 12.60 ms | 0/270 |
| Soft Spectrum, 320 ms, second run | 5.13 ms | 12.13 ms | 0/270 |
| Weather, low load | 10.42 ms | 17.11 ms | 20/270 |
| Weather, storm | 10.96 ms | 14.46 ms | 0/270 |

The numbers vary with other activity. They do not guarantee a locked presentation rate. The cloud uses 864 × 540 rays and temporal reconstruction. The spheres use 4× multisampling.
