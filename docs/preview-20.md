# Preview 20 · Smoother playback

**Open the menu in the top left and choose Timing & quality.** The number beside the buttons shows the current scene resolution. Playback settings stay on this Mac. Share the same board with someone else and they can make their own choice.

| Mode | When to use it |
|---|---|
| Auto | Everyday editing and performance. Adjust the moving picture to available GPU time. Target 60 fps, or 30 in Low Power Mode. |
| Full | Inspect tiny details, compare artwork or show a scene on a fast GPU. Keep the working scene at 1728 × 1080. |
| Eco | Leave Vessel running beside other work. Target 30 fps with a picture up to 1152 × 720. |

Press **F** to present. **E** still shows your controls and scene handles. Switch modes while playing to compare. When paused, the choice takes effect on playback so the old frame stays still. The controls and the board use the window's scale in all three modes.

## What changes

Auto watches recent Metal times. A slow frame here or there should leave the picture alone. Sustained pressure can lower the working resolution. It takes sustained headroom to raise it. The available widths range from 960 to 1728 pixels for a large picture. A small Output can go down to 768. Shadow textures and the grid that holds mist scale with the picture. Fine volume noise keeps its original detail. Large screens can show softer fine lines at lower settings. Select Full to fix the resolution.

Vessel keeps the geometry, the material graph, 4× surface antialiasing where supported, and the same camera and motion history. Cylinder and cone faces share work without merging cap normals. Smaller terrain grids now reuse vertices too. Moving between preview sizes reuses the loaded artwork and the seed textures for clouds. New standalone players choose Auto independently. Wallpapers keep their existing power and visibility schedule.

## A live test on an M4 Mac mini

We opened each look of [Cartoon Viaduct](../examples/modeling/Cartoon%20Viaduct.vessel) in a separate session and pressed **F**. The window sampled a 1360-pixel-wide picture. Each row uses 180 consecutive timings at a stable working resolution with no live audio. Preview 19 used its original 1728 × 1080 Present setting. Preview 20 used Auto. [Sorbet](reference/Sorbet.vessel) is a lighter scene.

| Look | Preview 19 submits/s | Preview 20 submits/s | Auto size | Auto median GPU ms | Auto p95 GPU ms | GPU frames over 16.67 ms |
|---|---:|---:|---|---:|---:|---:|
| Cel | 40.1 | 60.0 | 960 × 600 | 11.39 | 13.04 | 0/180 |
| Comic | 37.0 | 60.0 | 960 × 600 | 11.86 | 14.63 | 0/180 |
| Gouache | 35.0 | 60.0 | 960 × 600 | 10.97 | 13.69 | 0/180 |
| Pencil | 32.5 | 60.0 | 960 × 600 | 12.06 | 15.07 | 2/180 |
| Poster | 37.4 | 60.0 | 960 × 600 | 9.89 | 13.34 | 0/180 |
| Dusk | 44.9 | 60.0 | 1152 × 720 | 10.65 | 13.68 | 1/180 |
| Sorbet | 60.0 | 59.9 | 1728 × 1080 | 4.18 | 6.19 | 0/180 |

These are successful submissions from the editor. The display may present fewer frames. GPU times cover the scene and preview filtering. The editor, scheduling and presentation also take time. The p95 is the time at or below which 95% of those frames finished. A 60 Hz display has 1000 ÷ 60 ≈ 16.67 ms between refreshes. Going over can make motion uneven. Individual machines, display modes, visualizations and competing workloads will vary.

## At the same resolution

The separate `vessel benchmark` test always works at 1728 × 1080. It runs an eight-second sweep after 20 warm-up frames. The measurements below use 180 frames per look from the release builds, with inputs held fixed and no editor. Each run is a sample. Small differences can go either way.

| Look | Preview 19 median ms | Preview 20 median ms | Preview 20 p95 ms |
|---|---:|---:|---:|
| Cel | 21.46 | 18.54 | 22.24 |
| Comic | 24.47 | 20.83 | 24.66 |
| Gouache | 25.98 | 23.12 | 27.48 |
| Pencil | 28.74 | 25.73 | 30.63 |
| Poster | 23.73 | 22.57 | 26.16 |
| Dusk | 19.68 | 18.21 | 21.73 |
| Sorbet | 2.51 | 3.07 | 5.59 |

The six full-size railway scenes still take more than 16.67 ms at the median on this M4. The lighter Sorbet run was slightly slower than before. All 96 reference frames from 48 projects matched Preview 19 pixel for pixel at full resolution. The artwork stays editable. [Measure your own board with MCP](mcp.md#measure-a-draft-before-accepting-it) or try the same benchmark in Terminal.

```sh
/Applications/Vessel.app/Contents/MacOS/vessel benchmark 'Cartoon Viaduct' --json
```
