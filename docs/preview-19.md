# Vessel Preview 19 · Edit Output

Press **E** to reach your sliders and scene handles together. Try it over the picture on the board, in **Present**, or on a second display.

[![Viaduct with the curve and its controls in the same window.](edit-output.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Edit-Output.mp4)

[Watch the 12-second walkthrough](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Edit-Output.mp4) · [Download for Mac](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Vessel-macOS-arm64.zip) · [Update an existing copy](updates.md)

## Play the railway

1. Open **Examples → Modelling → Viaduct**. Choose **Audio → Test bands** for a silent sound check, or **System audio** with music playing.
2. Press **E**. Pull **Forest** left to clear the slopes. Drag a white circle over the valley and watch the railway follow.
3. Raise **Height** to make the carriages spring up with the beat. Click the label above the slider, type **400** and press Return for a gentler response.
4. Press **⌘Z** to step back one change. **Done** or **E** hides the tools and keeps your work.

The walkthrough shows the actual board with simulated frequency bands. It is silent.

## Give the railway six finishes

[![One train in six finishes](studies/viaduct-looks.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Cartoon-Viaduct.mp4)

Open **Examples → Modelling → Cartoon Viaduct**. Press **E** and click **Look**, or drag its slider. Cel, Comic, Gouache, Pencil, Poster and Dusk share the railway and its controls. Try **Dusk** to see three lanterns pulse above the valley mist. Change the route in one look and the others follow.

[Watch the 16-second comparison](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Cartoon-Viaduct.mp4) · [Explore the nine new nodes](stylization.md) · [Open Sorbet, a small painted planet](reference/Sorbet.vessel)

## Give the picture more space

**F** opens Present in the editor window. Move the pointer to the upper right to reveal **Edit**. **⇧⌘P** on the board opens a separate Output. Press **E** there to keep editing. The two windows share one graph, one render and one undo history.

A small or obscured card can temporarily use the whole editor. When Vessel enlarges it for you, **Done** returns you to the board. A narrow window pages the sliders. Wider ones let you drag the strip by its dotted grip.

Select a node with a value and choose **Pin control** from the bottom toolbar. Controls also work on pictures without geometry, such as **Cumulus**. **⌘I** remains a shortcut for the same mode. **Tab** still works in Present.

[How to edit curves, solids and lights](scene.md) · [All examples](../examples/README.md)

Existing projects still open. Boards that use the new nodes need Preview 19 or later. A standalone player shows its controls with **E**. Scene editing happens in Vessel.

## On the M4 Mac mini

These runs use the signed Apple Silicon build with 4× MSAA. Each row measures 180 frames with live audio off. The board columns come from Vessel’s own diagnostics in a 1360 × 790 window with the graph fitted. Vessel draws the scene at 960 × 600 and downsamples it to the small card. Submissions count frames handed to the window system. They can differ from displayed frames.

The full-size columns come from `vessel benchmark`. It renders at 1728 × 1080 with each graph’s own shadow settings, warms up for 20 frames, then samples eight seconds of movement. This measures Metal time for the scene alone. The last column counts frames above the 16.67 ms budget for 60 Hz.

| Look | Board GPU median | Board submissions/s | Full GPU median | Full GPU p95 | Full over budget |
|---|---:|---:|---:|---:|---:|
| Cel | 15.24 ms | 56.1 | 21.46 ms | 25.62 ms | 174/180 |
| Comic | 15.67 ms | 53.5 | 24.47 ms | 28.80 ms | 178/180 |
| Gouache | 14.11 ms | 58.6 | 25.98 ms | 30.35 ms | 180/180 |
| Pencil | 14.87 ms | 56.7 | 28.74 ms | 32.13 ms | 180/180 |
| Poster | 14.09 ms | 59.7 | 23.73 ms | 28.11 ms | 180/180 |
| Dusk | 13.40 ms | 60.0 | 19.68 ms | 24.08 ms | 154/180 |
| Sorbet | 0.85 ms | 60.0 | 2.51 ms | 4.99 ms | 0/180 |

All six train finishes exceed the 60 Hz budget at full size on this Mac. Start with Dusk or Cel for the train. Sorbet leaves more room for other effects. Larger cards, interactive 3D handles, Present and the separate window use the full scene resolution.

To reproduce the full-size test, select a finish, save a copy with **⇧⌘S**, then run the benchmark on that project. The built-in Cartoon Viaduct starts on Cel.

```sh
/Applications/Vessel.app/Contents/MacOS/vessel benchmark --json "$HOME/Documents/My Railway.vessel"
```

All 612 Blood tests passed with the cache disabled on Blood 0.0.26. Two sampled frames from each of 47 existing files matched Preview 18 pixel for pixel. With the same time and simulated inputs, Dusk and Viaduct rendered identical frames in three comparisons.
