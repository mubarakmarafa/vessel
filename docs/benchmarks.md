# Motion studies

Can a visual idea survive the trip from a Blender tutorial to a live instrument? We used [Ducky 3D’s tutorials](https://www.youtube.com/@TheDucky3D) as a series of prompts for testing Vessel’s vocabulary. These are original patches. We used public thumbnails, titles, descriptions and the available transcript excerpts for the proximity and grid studies. We didn’t watch every lesson through or import any Blender files.

Open **Examples**, pick a piece, then change one connection. If removing the source changes only a tint, look for a second place in the graph where you could change the silhouette.

| [Relay](../examples/archive/Relay.vessel) | [Iris](../examples/Iris.vessel) | [Vellum](../examples/Vellum.vessel) |
| --- | --- | --- |
| ![Gold ball lifting red tiles](studies/Relay.png) | ![Gold arcs around an aperture](studies/Iris.png) | ![Sheets of warm color](studies/Vellum.png) |
| [Plume](../examples/archive/Plume.vessel) | [Prism](../examples/archive/Prism.vessel) | [Ion](../examples/archive/Ion.vessel) |
| ![Thousands of pearl-like instances following a curve](studies/Plume.png) | ![Magenta light seen through fluted glass](studies/Prism.png) | ![A ring of cyan and orange sparks](studies/Ion.png) |

All six stills are renders at 0.72 seconds with synthetic inputs at zero, except Iris with Treble at full strength.

## Weight and distance

**Can a moving object influence the floor under it?** In [Relay](../examples/archive/Relay.vessel) a gold sphere passes over a grid of 560 tiles. The same Proximity field that makes a tile rise and stretch also changes its color. Move the target and the hot spot follows. Try halving the radius, then turning up Bass. This was the test for a moving geometry target, distance falloff and independent per-axis scaling. [Proximity lesson](https://glasp.co/youtube/XytiZObyYAA) · [Grid lesson](https://glasp.co/youtube/h619KOsx9uY)

**Can a beat lift an object off its shadow?** [Hop](../examples/archive/Hop.vessel) uses 14 spheres. Scene Time keeps them bouncing through silence. Bass adds travel. Beat feeds an Envelope so a sharp onset can have a longer release. Turn down the lift, then try a slow envelope. In [Spectrum](../examples/Spectrum.vessel), 896 spheres have three independently driven displacements. [Compare the three bands](reactivity.md) · [Audio visualizer reference](https://www.youtube.com/watch?v=qfGSl_VCSy4)

## Curves and surfaces

**Can the same path carry a solid, a ribbon and a particle stream?** [Loom](../examples/archive/Loom.vessel) instances 46 tubes in three families and twists them with agent activity. [Vellum](../examples/Vellum.vessel) stacks 28 ribbons and uses a shared wave and ramp to make the layers legible. [Plume](../examples/archive/Plume.vessel) sends 3,500 spheres down a spline with noise and depth of field. Try swapping a tapping signal for Treble on Plume. [Abstract motion study](https://www.youtube.com/watch?v=agNT-6IxN2I) · [Particle flow](https://www.youtube.com/watch?v=eBNolzjnHtE) · [Palette](https://www.youtube.com/watch?v=9rn3_US5gFM) · [Color contrast](https://www.youtube.com/watch?v=U5y1Krd-ykk)

**Does a sheet still read as a solid when viewed edge-on?** [Ripple](../examples/archive/Ripple.vessel) and [Porcelain](../examples/Porcelain.vessel) pass an Arc through Ribbon and Solidify. Drag in Output to inspect the rim. The two patches use the same idea on a line and on a ring. [Rotor](../examples/archive/Rotor.vessel) and [Torque](../examples/Torque.vessel) show how far a stretched cube can go with rotation fields and alternating highlights. [Wallpaper reference](https://www.youtube.com/watch?v=KhBaHDvIamw) · [Complex motion](https://www.youtube.com/watch?v=mBJLIyDuV2E)

## Light and rhythm

**Can you tell the inputs apart with the color turned down?** In [Iris](../examples/Iris.vessel), listen for bass by watching the aperture and for highs by watching the sparks. [Siren](../examples/archive/Siren.vessel) distributes 12 frequency bands across 34 tori. [Switchboard](../examples/archive/Switchboard.vessel) moves two layers of a 32 × 24 grid. Test each connection with **Audio → Test bands** before using system playback. [Eye animation](https://www.youtube.com/watch?v=POnUgEk3rNU) · [Frequency sampling](https://www.youtube.com/watch?v=B0KwaI0Eqqk) · [Beyond waveforms](https://www.youtube.com/watch?v=2xGchC_1Mi8)

**Can you make the light itself carry the movement?** [Ion](../examples/archive/Ion.vessel) sends trails around an arc. [Prism](../examples/archive/Prism.vessel) adds a glass pass over a changing path. Set the refraction to zero, then bring it back while adjusting flute count. Try placing Glare on the other side of the glass. [Wave reference](https://www.youtube.com/watch?v=89ZPdMI_nE8) · [Glass reference](https://www.youtube.com/watch?v=vemW4ceygRg)

## Where the model ends

The geometry is procedural. Solidify adds thickness to a ribbon. Flow and Trails sample a path at offsets in time. They can suggest inertia without simulating collisions. Fluted Glass refracts an already rendered image. It cannot reveal an object hidden behind another one. Depth of Field operates on a depth texture. These techniques keep a live patch editable within a frame budget. There is no arbitrary mesh editing, path tracing or physics solver.

[Performance and signal checks](verification.md) · [Have an agent build a patch from a still](reference/README.md) · [Earlier Blender measurements](geometry-nodes-research.md)
