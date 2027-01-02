# After Hours

The record is spinning. Across the water, the last train slips past the towers. Drag **Nightfall** down and you can keep the sun from setting.

[Watch the 25-second film](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.9/After-Hours.mp4) · [Get the layered SVG](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.9/After-Hours.svg) · [Open the board](../examples/After%20Hours.vessel)

![A rooftop listening room at dusk, with a turntable, warm lamps, a steaming cup and a train crossing the skyline](after-hours.png)

## Play the example

1. Open **Examples → After Hours**. The whole scene works with the sound input off. An LFO carries the sky from sunset to midnight and back in 25 seconds.
2. Choose **Audio → Test bands**. Bass moves the left needle. Treble moves the right one and lifts the lights. Press **E** to adjust **Nightfall**, **Bass response** and **Lamp glow**. Try turning one down at a time.
3. Select **SVG Path** and press **Return**. Drag an anchor or a handle to reshape the string of lights. Press **I** to split a segment, **Delete** to remove an anchor, **Return** to apply or **Esc** to discard. One undo restores the old curve.
4. Open the folded groups to explore **Night train**, **Window seat**, **Turntable** and **Film**. The board embeds the original drawing once. The sky, foliage, steam, vinyl and meter needles are separately addressable.

The full board has 23 live illustration layers. The static cord and bulbs in the SVG become a path and moving lights in the board. The turntable and receiver started with a Quiver AI Arrow 2 drawing. The skyline, train, furniture, light rig and animation were composed for Vessel. The movie is a silent render from Vessel's Metal renderer with simulated band levels.

## Drive it from another display

[Download Night Shift](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.9/Night-Shift.vessel), a second version made through Vessel’s MCP tools. Open the file with **⌘O**. Click **Use cursor…** on a cursor node and **Enable for this board**. Pop out Output and put the picture on a second display.

| Try this | What drives it |
| --- | --- |
| Move from the left edge of the desktop to the right | **Cursor X** changes the time of day. |
| Move from the top edge to the bottom | **Cursor Y** brings up the lamps. |
| Keep moving at an even pace | **Cursor Speed** holds the left meter up. |
| Flick, stop or reverse direction | **Cursor Acceleration** kicks the right meter and sets the cord swaying. |

All four are ordinary signals. Search for `mouse` or `cursor` with **Tab**. Connect a signal to a value socket or put a **Control** in between for a manual limit. One consent covers all four nodes on this board.

X and Y range from zero to one across the bounding rectangle of all connected displays in Mac points. They stay continuous when crossing a display boundary. Speed is the length of a smoothed velocity vector. Acceleration measures changes in that vector, including changes in direction. The response decays after a flick.

Vessel samples the current position with [AppKit](https://developer.apple.com/documentation/appkit/nsevent/mouselocation) and uses the [display layout](https://developer.apple.com/documentation/appkit/nsscreen/screens) to normalize it. This works outside the Vessel window. The input ignores clicks, keeps no trail, and sends no live pointer readings to agents. **Cursor on ×** stops sampling. Switching boards, removing the last cursor node or quitting clears access. The saved file contains the wiring and sensitivity. A recipient has to enable their own input.

## Bring a drawing

Start with **⌘N** and **Import artwork…** in the project menu, or open an SVG or PNG with **⌘O**. A blank board gets an Output and a matching Aspect Ratio when a preset fits. On an existing board, use **Composite** to place the new texture over the old one. An occupied Output keeps its connection.

| Node | How to use it |
| --- | --- |
| **SVG Layer** | Select the node and press **Return**. Browse with the arrow keys. Return uses a layer, **⇧Return** adds it as a separate node, **X** opens the contour picker. |
| **Image** | Use a transparent PNG. Press Return on its node to switch between **Smooth** and **Pixel** sampling. |
| **SVG Path** | Load a curve directly or extract one from an SVG Layer. Feed it to **Ribbon**, **Curve Tube**, **Instance on Points** or **Path Lights**. Editing a path leaves the source drawing intact. |
| **Layer Transform** | Put this before Composite to animate just one texture. Try **Steam** on a thin wisp, **Breathe** on a leaf, or **Pivot** on a needle. Use **Shade** for a cool night tint. |
| **Path Lights** | Choose Lanterns, Dots, Stroke or Sparks. Adjust the count on SVG Path. Patch separate signals to light and sway. |

Use **Composite** with the background on the first socket and foreground on the second. Keep a shared viewBox across layers to preserve alignment. **⌘S** writes a portable copy with embedded artwork. It can be moved away from the original files.

## Move the camera

With free framing, drag to orbit, Shift-drag to pan, and pinch or use the mouse wheel to zoom at the pointer. These work inside Output, in **Present** and in the detached window, including when the window is fullscreen. In either large view, **0** resets the camera. On the board use **Reset** on Output. The camera is shared, saved and undoable. The original scene remains editable. A stack of flat layers tilts as one plane. For a deliberately single-view collage, hover below the Output picture and choose [Lock framing](outputs.md#lock-framing).

**F** presents in the editor window. **⇧F** switches Fill and Fit there. In a popped-out window, **F** or double-click switches Fill and Fit. Hover at top right or press **E** to show the controls.

## Format limits

- Prefer static paths, shapes, named groups, explicit fills and strokes, and linear gradients. Convert type to outlines. Flatten complex CSS, masks, clipping paths and filters into transparent PNGs first. The pinned SVG renderer approximates radial gradients with mirrored linear stops. It does not provide browser rendering or load external assets.
- SVG files can be up to 1 MiB. The layer list includes top-level shapes and groups plus named descendants, up to 256 parts. A contour can contain up to 256 cubic segments. Use 2–512 placement sites or up to 128 individual lights.
- A PNG can be up to 4 MiB, 8,388,608 pixels and 8,192 pixels on either axis. A board can embed up to 64 assets and 8 MiB of encoded artwork. Up to 24 illustration layers can contribute to one Output.
- Blood decodes the artwork and caches cropped textures. Metal handles the per-frame transforms, shading, lights and compositing. The picture uses the existing 1728 × 1080 render surface. Very deep zoom can reveal raster detail.

For programmatic changes see the [agent editing guide](mcp.md#illustrations-and-pointer-inputs).

## Checks

The Apple Silicon Preview 9 build uses Blood 0.0.26. The standard suite and optimized AddressSanitizer run each passed all 316 tests. The app and its embedded Metal shaders use no custom native shim.

- On an M4 Mac mini, the signed build measured **10.03 ms median** and **12.85 ms p95** for After Hours. The 180 measured Metal frames all finished within 16.67 ms. The built-in benchmark sweeps the first eight seconds with fixed inputs after 20 warm-up frames. It measures the 1728 × 1080 scene, including three post passes. This 2D scene uses one sample per pixel.
- In a separate native build with the board showing, four 300-frame windows reported 59.1, 60.0, 60.0 and 60.0 submissions per second. The Mac was locked. These are app submissions, not a measurement of displayed frames or input latency.
- An MCP client sent the full SVG to an empty board with Observe access, previewed two simulated cursor levels, and proposed a remix with nine lights. The live board and library stayed unchanged until acceptance. Reopening the saved board reproduced the accepted preview pixel for pixel at the same time.
- Twelve Preview 8 projects retained their 571 nodes, 612 connections, 57 groups and pinned values. One was a custom edit with a fixed-time render comparison. No originals were rewritten.
- The native window tests used keyboard events. The test suite exercises pointer events in both UI scenes. It also simulates display arrangements, speed and reversals. A separate test build confirmed AppKit sampling and attachment of the pinch recognizer. A physical two-display gesture test and live music in After Hours remain hands-on checks.

To reproduce the timing after installing the app, run the following in Terminal.

```sh
/Applications/Vessel.app/Contents/MacOS/vessel benchmark --json "After Hours"
```
