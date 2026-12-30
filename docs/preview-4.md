# Vessel 0.1 Preview 4

[Download for Apple Silicon](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.4/Vessel-macOS-arm64.zip) · [Release and checksum](https://github.com/mubarakmarafa/vessel/releases/tag/v0.1.0-preview.4) · [Vessel Graphs companion skill](../skills/vessel-graphs/SKILL.md)

## Try it

1. Open **Examples → Nebula**. Press **B** to put the moving picture behind the graph, then **Esc** to get the grid back. Try the opacity on **Composite**. The gas and stars come from separate Render branches. Each can have its own effects.
2. To insert an effect, drag a compatible node over a cable. Release on the white preview to split the connection. One **⌘Z** restores the previous wiring and position.
3. Choose **Remix** on **Alpenglow** and copy a prompt for Claude Code or Codex. Ask for a night sky, a larger moon and a slider for its size. With **Observe** enabled, watch the proposal appear, go **Back to live** while it changes, then choose **Accept edit** on the finished proposal. You can undo the whole edit at once.
4. The [companion skill](../skills/vessel-graphs/SKILL.md) is inside the app under `Contents/Resources/skills/vessel-graphs` and [available separately](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.4/vessel-graphs.zip). It teaches graph layout, reference matching, editable controls and [performance checks](mcp.md#measure-a-draft-before-accepting-it). The prompt works on its own too.

## What shipped

Build 7 uses Blood 0.0.26 and embedded Metal shaders. The native app includes 90 node types, 10 editable examples with 32 named controls and 10 MCP tools. It runs on Apple Silicon with macOS 15 or newer. The ZIP is 4,502,961 bytes. Regular files inside the extracted app total 6,805,810 bytes before filesystem overhead. The launch film and its JavaScript production tools stay outside the app.

The signed, notarized ZIP was downloaded from the public release. The app passed strict code-signature, stapled-ticket and Gatekeeper distribution checks. Standard and release AddressSanitizer runs each passed 274 tests. We compared 79 output renders across the ten gallery projects and 22 archived files. All 79 matched the source build pixel for pixel on the same machine. On Nebula, an MCP client also verified that profiling a preview preserved the saved graph, revision and requested frame.

## Launch

Apple M4 Mac mini, 16 GB, macOS 27.2.1, 60 Hz display. Ten direct process launches of the downloaded app used a separate home directory. A test harness started a monotonic clock immediately before starting each process and watched for its onscreen editor window. The first run took **666.4 ms**. The next nine took **172.8 ms median** (170.4 to 184.6 ms).

This measures a warm window launch. Every first screenshot contained the Iris artwork. The median warm run reached the end of screenshot capture at 306.5 ms, including capture overhead. Neither measurement isolates first-pixel latency or the initial Gatekeeper check after a browser download.

## Frame timing

The native editor and the Metal benchmark answer different questions. The editor counts successful submissions in a 1360 × 790 window. We discarded the first 300 and timed the next 900 per graph. The numbers include the window, graph, camera, preview and frame pacing. Other Vessel windows were active, so these are shared-machine results. Display scanout was not instrumented.

For GPU time we used the released executable's `benchmark --json` command. Metal timed each scene at 1728 × 1080 with fixed external inputs, the default shadow settings and 4× multisampling on supported surfaces. The benchmark warms up for 20 frames and measures 180 instants spanning eight seconds. It excludes the editor, screen capture and PNG encoding. P95 is the 95th percentile. A 60 Hz display gives the whole frame 16.67 ms.

| Example | Editor fps | Editor ms/frame | GPU median ms | GPU p95 ms | GPU frames over 16.67 ms out of 180 |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Keystroke](../examples/Keystroke.vessel) | 60.00 | 16.67 | 3.52 | 6.09 | 0 |
| [Iris](../examples/Iris.vessel) | 60.00 | 16.67 | 5.07 | 8.30 | 0 |
| [Torque](../examples/Torque.vessel) | 60.01 | 16.66 | 7.76 | 11.50 | 0 |
| [Spectrum](../examples/Spectrum.vessel) | 60.02 | 16.66 | 11.92 | 16.14 | 7 |
| [Nebula](../examples/Nebula.vessel) | 59.32 | 16.86 | 12.33 | 16.20 | 6 |
| [Cardinal](../examples/Cardinal.vessel) | 56.31 | 17.76 | 13.40 | 17.10 | 13 |
| [Vellum](../examples/Vellum.vessel) | 59.78 | 16.73 | 13.47 | 16.90 | 13 |
| [Alpenglow](../examples/Alpenglow.vessel) | 50.48 | 19.81 | 14.59 | 18.80 | 37 |
| [Topograph](../examples/Topograph.vessel) | 49.75 | 20.10 | 16.11 | 20.19 | 72 |
| [Loom](../examples/archive/Loom.vessel) | 46.05 | 21.71 | 17.31 | 23.64 | 110 |

The archived [Pulse](../examples/archive/Pulse.vessel) graph submitted 50,000 instances at 60.0 fps on the same setup. **Loom** and **Topograph** are useful stress cases. Their slower frames exceed the 60 Hz budget. Use the same board, input levels, time and display settings when comparing machines or changes.

To measure your own Mac, run this in Terminal after dragging Vessel into Applications.

```sh
/Applications/Vessel.app/Contents/MacOS/vessel benchmark --json
/Applications/Vessel.app/Contents/MacOS/vessel benchmark Nebula
```

For the actual editor, open **☰ → Timing**. For a draft, ask your agent to compare the original and proposed graph at matching inputs before accepting. A faster graph still needs to look right at rest and at full signal.
