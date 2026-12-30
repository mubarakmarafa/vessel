# Cumulus · Preview 8

[Download Vessel for Apple Silicon](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.8/Vessel-macOS-arm64.zip) · [Watch eight seconds](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.8/Cumulus.mp4) · [Release files and checksum](https://github.com/mubarakmarafa/vessel/releases/tag/v0.1.0-preview.8) · [Keep your existing work](preview-7.md#keep-your-board)

![Low sunlight breaks through a blue-grey cloud, with peach light along its ragged edges.](reference/Cumulus.png)

Open **Examples → Cumulus**. Press **⌘I** and move **Sun** slowly from 55% to 60%. Watch for the first gap where the light gets through. Lower **Density** to see the cool, shadowed core thin out. **Gusts** changes how much the surface rolls.

The cloud drifts even in silence. For a voice response, enable **Microphone** and speak. The microphone feeds Gusts, so a louder sound disturbs the wisps. The [silent clip](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.8/Cumulus.mp4) uses three simulated gusts. You can replace Microphone with Bass or another live input.

## Inside the board

[Cumulus](../examples/Cumulus.vessel) is an ordinary 15-node board. Double-click **Wind**, **Cloud** or **Sun & sky** to see how each part works. Press **⌘J** to keep a project or duplicate a saved one before experimenting.

| Node | What to try |
| --- | --- |
| Curl Noise | Slow the wind down. Raise strength for twisting eddies. |
| Volume Noise | Change the seed for a new formation. Increase erosion to break up its edge. |
| Volume | Pick Cumulus, Sphere, Box, Stratus, Plume or Ring. Plug a patterned field such as 3D Voronoi into the mask to carve gaps through it. |
| Smooth Union | Send two transformed volumes into A and B. Increase the blend until their silhouettes flow together. See Confluence below. |
| Volume Material | Raise extinction to block more light. Increase scattering to redirect more of it. Positive anisotropy strengthens the bright rim when looking toward the light. |
| Multiple Scattering | Increase Bounce for a softer core. The shader approximates one to four scattering orders. |
| Volumetric Light | Move the light toward the camera axis for backlighting. Increase haze to see shafts through gaps. Choose a clear background for compositing. |

**To build a cloud from scratch**, connect Curl Noise → Volume Noise → Volume → Volume Material → Multiple Scattering → Volumetric Light → Render → Output. Start with a sky and no post effects. Set the camera, break up the silhouette and move the light before adding Glare. To light two shapes together, insert Smooth Union before the material. To give them different colours or post effects, render each branch separately and feed them into Composite.

**For an agent**, open a copy, press **⌘K** and use the [companion skill](../skills/vessel-graphs/SKILL.md). A brief to try on Cumulus follows.

> Keep my original board. On a duplicate, turn the cloud into late-evening mist with a warm rim and dark blue interior. Keep the three sliders. Drive Gusts with bass and leave a light breeze when playback stops. Use the volumes guide and preview the board and output at the same moment with quiet and loud bass. Measure GPU cost before asking me to accept.

On an empty board, `vessel_get_guide` with `{"topic":"volumes"}` returns a working set of operations. On an existing board, inspect the graph first and reuse its IDs. The Volume inputs are pattern (lane 0), mask (1) and density modulation (2). Material detail encodes anisotropy as `g = (detail − 90) / 100`. A zero signal and an unavailable sensor have different meanings. A connected but disabled microphone leaves a density mask open. A measured zero closes it.

## Two more boards

Open these downloads with **⌘O**. They are separate projects so you can experiment without changing the gallery. [Loom](../examples/archive/Loom.vessel) is still available in the archive.

| [Daylight](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.8/Daylight.vessel) | [Confluence](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.8/Confluence.vessel) |
| --- | --- |
| [![A white cumulus against a clear blue sky.](reference/Daylight.png)](reference/Daylight.vessel) | [![Two interlocking rings of peach and indigo smoke.](reference/Confluence.png)](reference/Confluence.vessel) |
| Change the elevation of a high, off-axis sun. Soften the underside with Bounce. | Two spinning rings share one field. Change Fusion to soften the join, or Ember to change the light. |

## What runs on the GPU

The [Blood graph](../volumes.blood) describes the density, its bounds, the light and the camera. [Embedded Metal kernels](../volume_shader.blood) build reusable 96³ noise and curl textures, evaluate the density on a 168 × 104 × 96 grid and estimate how much light reaches each cell. The camera samples through the illuminated grid, accumulating colour and transmittance. Empty tiles are skipped. The wispy edges and the shadows inside the cloud both come from density.

The [renderer](../volume_renderer.blood) traces 864 × 540 rays and reconstructs a 1728 × 1080 image. Moving volumes jitter the ray samples and blend recent history clamped to the current neighbourhood. Each branch has its own history. A new still render stands on its own. The app allocates these resources on demand.

One Render integrates up to four source volumes through Smooth Union with a shared material and light. Each mask has a 32-instruction field budget. Opaque mesh depth can stop rays in a joined scene. Two-way shadows between meshes and volumes are still out of scope. Fine detail is limited by the grid, and fast changes can soften during reconstruction. The benchmark's `shadows` flag describes mesh shadows. Cloud self-shadowing remains active.

For background on this approach, see [Guerrilla’s Nubis presentation](https://www.guerrilla-games.com/read/nubis-authoring-real-time-volumetric-cloudscapes-with-the-decima-engine) and [Epic’s discussion of scattering approximations](https://dev.epicgames.com/documentation/en-us/unreal-engine/volumetric-cloud-component-in-unreal-engine). The examples generate their density and lighting procedurally.

## Checks

Build 11 uses Blood 0.0.26 and embedded Metal shaders. The app archive is 4,599,184 bytes. The following measurements used the signed, notarized app extracted from the ZIP on an M4 Mac mini running macOS 27.2.1.

| Scene | GPU median | GPU p95 | Frames over 16.67 ms |
| --- | ---: | ---: | ---: |
| Cumulus, microphone off | 8.57 ms | 12.82 ms | 0 / 180 |
| Cumulus, simulated silence | 9.04 ms | 12.13 ms | 0 / 180 |
| Cumulus, simulated full level | 8.89 ms | 12.14 ms | 0 / 180 |
| Daylight | 9.51 ms | 13.99 ms | 1 / 180 |
| Confluence | 10.02 ms | 14.23 ms | 0 / 180 |

Each run measures the scene at 1728 × 1080 after 20 warmup frames, sampling eight seconds of motion with fixed inputs. Reproduce with `/Applications/Vessel.app/Contents/MacOS/vessel benchmark --json Cumulus` or substitute a file path. The two microphone cases used `vessel_render_frame` with `benchmark:true`, time 0 and `simulate.microphone` set to 0 or 1. This checks input routing without recording sound. Live microphone hardware was untested in this run.

The native editor running Cumulus submitted 1,200 frames in 20.023 seconds, averaging **59.93 submissions per second** in a 1360 × 790 window. This measures application pacing. The table measures Metal scene work alone. Neither counts displayed frames, and results will vary with hardware, other apps and graph changes.

- The compiler check, lint and build passed. All 300 tests passed in both the standard and AddressSanitizer release runs.
- The upgrade check compared 12 boards from Preview 7, including a custom edit. All 621 nodes, 666 connections, 59 groups and pinned controls matched. The original files were unchanged.
- A live stdio MCP client started from a blank board, used the volumes guide, compared quiet and loud previews, then changed the seed and light. Previewing wrote no project. After approval in the editor, the saved 10-node board reopened and rendered a byte-identical still at the same time and inputs.
