# Vessel 0.1 Preview 5 · Alpenglow

[Download for Apple Silicon](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.5/Vessel-macOS-arm64.zip) · [Release and checksum](https://github.com/mubarakmarafa/vessel/releases/tag/v0.1.0-preview.5) · [Editable graph](../examples/Alpenglow.vessel)

Open **Examples → Alpenglow**. The sun crosses the peaks during the day. The stars come out at dusk and a pale moon rises over the ridges. CPU load changes the shape of the hills at any hour.

| 06:00 | 12:00 |
| --- | --- |
| ![Sunrise on the right of the ridge](alpenglow/06.png) | ![The sun high above blue mountains](alpenglow/12.png) |
| **17:00** | **00:00** |
| ![Gold light over the western peaks](alpenglow/17.png) | ![Moonlit peaks against an indigo sky](alpenglow/00.png) |

These are four renders of the same graph with the same animation time and CPU level. Only the hour changes.

## Try it

- Drag the slider on **Time of Day** to hold a minute. Click **Go live** or double-click the slider to return to the Mac’s local clock. Saving remembers either your fixed minute or the live setting.
- The gallery compresses a day into 32 seconds on hover. Opening the example uses your Mac’s clock. Pause holds the picture. Resume catches up to the current time.
- The orbit is an illustration with dawn around 06:00 and dusk around 18:00. It follows local civil time, including time zone and daylight saving changes. It uses no location data or astronomical calculations.
- The original sunset stays in [Preview 4](https://github.com/mubarakmarafa/vessel/blob/v0.1.0-preview.4/examples/Alpenglow.vessel). Previously saved graphs keep their wiring.

## Wire a clock into your own patch

Press **Tab** and search for **clock**. **Time of Day** sends a signal from 0 at midnight through 0.5 at noon, wrapping back to 0 at the next midnight. **Scene Time** still drives elapsed animation independently.

For an orbit, use **Transform Geometry** to move an object off centre, then connect **Time of Day** to the angle on **Rotate** set to 360°. For light that changes smoothly through midnight, use **Math → Cosine** at 1.00. It outputs +1 at midnight and −1 at noon. Put **Map Range** after it to set the two brightness levels.

For an [MCP preview](mcp.md#preview-a-local-hour), call `vessel_render_frame` with `{"time":22.4,"simulate":{"cpu":0.25,"hour":17}}`. Change `hour` to 0, 6 or 12 to reproduce the other views. The [companion skill](../skills/vessel-graphs/SKILL.md) includes clock-driven patches.

## Frame timing

On an M4 Mac mini with 16 GB and a 60 Hz display, the signed build submitted **59.48 fps** in a 1360 × 790 editor window with live CPU load and the local clock. We discarded the first 300 frames and timed the next 900. This measures submissions, including the editor.

The separate Metal benchmark of the unpacked app measured **9.99 ms median** and **14.21 ms p95** at 1728 × 1080 with 4× MSAA. All 180 timed frames stayed under 16.67 ms in that run. The benchmark warms up for 20 frames and sweeps eight animation seconds with fixed inputs. It excludes the editor. Run `./vessel benchmark Alpenglow --json` to repeat it.

The sky varies vertically, so it needs only two columns of vertices. Connecting Colour Ramp directly to Set Material lets Metal interpolate smooth gradients across both the sky and the ridges. The terrain still uses a 321 × 321 grid. Surface Texture remains useful for the changing detail across the sun.

## Checks

Build 8 runs on macOS 15 or later on Apple Silicon. It uses Blood 0.0.26 with embedded Metal shaders. The ZIP includes the Vessel Graphs skill.

- `blood check`, `blood lint`, `blood build -o vessel` and 278 tests passed. All 278 tests also passed under `blood test --release --asan`.
- Clock checks covered 1,440 minute boundaries, the Mac’s local time and processes launched in four additional time zones. MCP rendered every hour, an intermediate half hour and a fixed override.
- Strict code signature, stapled notarization ticket and Gatekeeper checks passed on the extracted app.
