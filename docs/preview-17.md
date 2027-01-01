# Vessel Preview 17 · Moving models

Drag one Bézier handle to redirect a railway. The sleepers, piers, carriages and wheels all follow the same bend.

[Mac download](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.17/Vessel-macOS-arm64.zip) · [28-second reel](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.17/Moving-Models.mp4) · [Six editable projects](../examples/modeling/)

## Take the train

1. Open **Examples → Modelling → Viaduct**. On Express, drag **Speed** to zero.
2. Select **Bézier Segment** on the left and press **⌘2**. Move **Handle 1 Y**, then **Handle 2 Z**. The train, bridge and rails share the guide. Press **⌘0** to see the entire board.
3. Bring Speed back up. Press **⌘F** and find **Curve to Points**. Change **Frame span** in the carriage placement to see how the distance between wheel contacts affects steering.

![Viaduct’s Bézier guide branches into the train, the bridge and its supports. The terrain and water meet them at Alpine pass.](studies/viaduct-board.png)

## Build from smaller parts

| Start with | Try | Example |
| --- | --- | --- |
| A path | Draw a Bézier Segment. Wind several Offset Curves around it. Drive Set Curve Radius with Spline Parameter. | [Hawser](../examples/modeling/Hawser.vessel) |
| A cross-section | Connect a second path to Curve Tube’s **Profile Curve**. The included SVG forms the flanges and web. | [I-beam](profiles/beam.vessel) |
| A blade of grass | Bend it above the root. Use Distribute Points on Faces to plant copies on a slope. | [Daisybank](../examples/modeling/Daisybank.vessel) |
| A leaf | Place leaves on a twig with Curve to Points, then repeat the whole twig. | [Equinox](../examples/modeling/Equinox.vessel) |
| A low-resolution mesh | Shape the silhouette with Extrude Faces, Mesh Bevel and Subdivision Surface. Add details with Mesh to Points. | [Headland](../examples/modeling/Headland.vessel) |
| A surface | Vary the patina on a copper instrument. PBR Texture accepts maps, fields and signals. | [Armillary](../examples/modeling/Armillary.vessel) |

If the attachments on a nested prototype sit just off the surface, set **Source space** to **Local** on the placement node. Keep **Display** to follow a directly rendered source. See the [modelling techniques, Blender studies and limits](procedural-modeling.md) and [material map conventions](materials.md).

## Follow a cable

**Tab** opens categories with hover help. Drag a cable into empty space to see compatible nodes and choose the receiving socket. **⌘F** finds a card already on the board, including one inside a folded group. Press **Esc** to return to the previous view.

![Spectrum has three bands on the left. The upper signal has a clear run into Pearls and the note above Smooth 3D explains its timing.](spectrum-board.png)

The 22 gallery boards leave wider gaps. Loading an existing project keeps its layout. **⌘L** arranges the board, **⌘Z** undoes an edit and **⌘1** returns to actual size. Below 32% zoom, overview tiles keep short names and mode labels visible. Double-click a tile to edit it. [Canvas guide](canvas.md)

## Build with an agent

Press **⌘K**. Paste the prompt into your agent and add a request like this.

> Build the bass-driven Glacier ring from Vessel’s modelling guide. Show me a quiet frame and a loud one. Keep the bass input visible, group the fins together and check the board at fit before applying.

The [companion skill](../skills/vessel-graphs/SKILL.md) and [MCP guide](mcp.md#build-a-kinetic-ring) use the live node catalogue and the same cable spacing rules. The board preview reports close pairs, crossings and leads that pass too close to other cards. [Open the resulting Glacier project](reference/Glacier.vessel).

## Measure your own scene

These are **Metal scene times** from the unpacked Preview 17 build on a 16 GB M4 Mac mini running macOS 27.2.1. Each run rendered 20 warm-up frames and 180 measured frames across eight seconds at 1728 × 1080, 4× MSAA and mesh shadows on. Live inputs were off. The second pass reversed the order of the projects.

| Model | Median ms · runs 1 / 2 | 95th percentile ms · runs 1 / 2 | Frames over 16.67 ms · both runs |
| --- | ---: | ---: | ---: |
| Armillary | 9.20 / 10.35 | 13.67 / 14.69 | 1 / 360 |
| Daisybank | 13.83 / 13.45 | 17.18 / 17.45 | 37 / 360 |
| Equinox | 8.01 / 8.25 | 11.79 / 12.90 | 0 / 360 |
| Hawser | 9.32 / 9.74 | 13.30 / 13.89 | 3 / 360 |
| Headland | 13.62 / 13.65 | 17.12 / 17.95 | 40 / 360 |
| Viaduct | 12.21 / 12.13 | 17.38 / 17.19 | 26 / 360 |

A 60 Hz frame has 16.67 ms. The table excludes CPU graph evaluation, mesh construction, the editor and the display compositor. The meadow, coast and train can exceed that budget even before the editor draws. For a slow patch, compare the same view with fewer copies or subdivisions. Try the shadow and antialiasing switches separately to see what costs the most.

```sh
vessel="/Applications/Vessel.app/Contents/MacOS/vessel"
"$vessel" benchmark Viaduct --json
"$vessel" benchmark Viaduct --no-shadows --json
"$vessel" benchmark Viaduct --no-msaa --json
```

Blood builds and caches topology on the CPU. Metal draws the instances and evaluates shader fields. Mesh editing has [geometry limits](procedural-modeling.md#cost-and-practical-limits). PBR images use object-space projection and work without UVs. Use separate maps or a packed occlusion, roughness and metallic (ORM) image. Imported UV coordinates and environment lighting are outside this release.

## Updating

Save a copy of your board with **⇧⌘S**, then choose **Vessel → Check for Updates…**. For a first install or a copy stuck in a read-only location, follow the [Finder steps](updates.md#finish-installing-vessel). Preview 17 opens earlier projects. Keep originals if you intend to go back to an older build, which cannot read the new nodes.
