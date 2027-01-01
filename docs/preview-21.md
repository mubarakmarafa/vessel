# Preview 21 · Motion studies

[Watch six scenes in 32 seconds](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.21/Motion-Studies.mp4) · [Open the boards](../examples/modeling/) · [Open the Pennant board](reference/Pennant.vessel)

[![Six frames from Motion studies, from stone breaking apart to a recovering bouquet.](studies/motion.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.21/Motion-Studies.mp4)

Open **Examples → Modelling**. Pick a scene, press **F** to fill the window and **E** to reveal the controls. Every board carries its own meshes, textures and lighting. The silent reel uses the same renderer with scripted inputs, drags and timing. You can try the boards with no microphone or network access.

## What to try

| Reel | Scene | One experiment |
| --- | --- | --- |
| 0:00 | [Gilt](../examples/modeling/Gilt.vessel) | Press **⌘P** and drag the small planet across the face. Watch which side falls away. Set **Progress** to zero and look for the seams. |
| 0:05 | [Lacquer](../examples/modeling/Lacquer.vessel) | Disconnect the Progress wire. Bring the glaze up to the nose, stop there and orbit to see its underside. |
| 0:10 | [Anthesis](../examples/modeling/Anthesis.vessel) | Disconnect the LFO from **Bloom** and open one flower slowly. Follow a numbered stamen as the camera moves. |
| 0:16 | [Sirocco](../examples/modeling/Sirocco.vessel) | Press **E** and push the invisible ball through the silk. CPU activity drives the wind. Change **Pins** to **Left** or replace the print in **Silk print**. |
| 0:21 | [Stillwater](../examples/modeling/Stillwater.vessel) | Drag the lantern in a circle. Stop, turn **Rain** to zero, then choose **Audio → Test bands** for rings on the bass. |
| 0:26 | [Conservatory](../examples/modeling/Conservatory.vessel) | Drag **Free Space** from 20% to 5% and back. Double-click to restore the live reading. The slider only changes the input. |

## Choose how motion works

**A field can control the pose directly.** In Gilt, Proximity samples the distance between each triangle's centre and the moving planet. Peel Faces uses that value to rotate and lift the face around its own pivot. The pieces keep their identities. An intact triangle still meets its neighbours. The field can travel in either direction. Detached pieces have no collision solver.

**A moving boundary can become geometry.** Liquid Surface needs a closed, consistently wound GLB of at most 65,536 triangles in its rest pose. It bakes distances from the original mesh once on the GPU. Each frame it rebuilds a narrow band of the surface around the moving contact line, clips the original mesh at the seam and keeps the original detail behind the wave. The pigment catches lights and casts shadows. Reverse Progress for a draining effect. There is no conservation of fluid volume, and very thin details can be smaller than a grid cell. Check the board diagnostic if an imported model has an open back, coarse triangles or invalid edges.

Gilt and Lacquer use an adaptation of [Marble Bust 01](https://polyhaven.com/a/marble_bust_01) by Rico Cilliers, available under [CC0](https://polyhaven.com/license).

**A tracker can draw on top.** Place Motion Trace immediately after Render. On a supported mesh, the marks use projected vertex IDs and depth to follow deformed geometry. Try **Image** after a composite or on animated artwork to follow changes in screen brightness. A moving camera can move those marks too. Labels are optional. For an opaque imported model, try **Shading → Fast** to share lighting work within a pixel while keeping antialiasing at silhouettes.

**One reading can drive a whole rig.** Conservatory reads free space on the Mac's Data volume, turns the fraction into a 5–20% window with Signal Range, smooths the result and scrubs a clip inside the original flower model. Keep the rig and replace the input to try the same movement with another source. [Storage privacy and controls](reactivity.md#let-a-plant-show-how-much-storage-is-free)

## Give motion a memory

**Ripple Surface** stores height and velocity on a plane. An increase in Impact makes a splash. A moving X/Z point makes a wake. Raise Rain for repeated drops. Choose whether waves fade into the edge or reflect back. There is one height per location, so this works for ponds and puddles. Waves cannot curl over and break.

**Cloth** keeps particle positions and solves stretch, shear and bend constraints against pins, gravity, gusts and one contact sphere. Its [Metal solver](../cloth_shader.blood) uses [XPBD](https://matthias-research.github.io/pages/publications/XPBD.pdf) with [small substeps](https://matthias-research.github.io/pages/publications/smallsteps.pdf). Stiffness resists deformation and Drag takes energy out of the motion. Start with the middle Grid setting. Use a smaller mesh beside other heavy layers. A folded sheet can pass through itself.

To steer either one, use the same **Transform Geometry** twice. Connect it to **Sphere** on Cloth or **Wake** on Ripple Surface. Include the transform in a **Join Geometry** downstream so that **E** can move its pivot. Use **Radius** to match the collider to the pictured ball. To carry a lamp too, connect the transform to **Follow** on Point Light, set Follow to 100% and use X, Y and Z as offsets.

Both solvers use steps of 1/120 second. A displayed frame takes at most eight catch-up steps. A gap longer than a third of a second keeps the last state and skips the lost time. Changing grid, pins or seed resets that state. Files save the recipe. They do not save every previous input. An isolated MCP frame starts with up to 300 ms of simulated history using the provided inputs. To see a wake, play and drag in the app.

[Build Pennant through MCP](mcp.md#give-the-scene-a-memory) · [How Auto quality works](preview-20.md)

## What we measured

In the signed build on an M4 Mac mini, we opened each unmodified board in a fresh library, chose Auto and entered Present in a 1360-wide window. The scene stayed at 1728 × 1080 throughout these samples. We read the latest 180 GPU frames from `vessel_get_diagnostics` per board. Each window covers about three seconds of playback. Startup and the physical display are outside this measurement.

| Scene | Median GPU | 95th percentile | Over 16.67 ms | Editor submissions/s |
| --- | ---: | ---: | ---: | ---: |
| Gilt | 7.63 ms | 10.88 ms | 0 / 180 | 60.0 |
| Lacquer | 9.07 ms | 12.79 ms | 0 / 180 | 59.9 |
| Anthesis | 6.85 ms | 10.75 ms | 0 / 180 | 60.0 |
| Sirocco | 7.60 ms | 10.26 ms | 0 / 180 | 59.9 |
| Stillwater | 8.80 ms | 12.28 ms | 0 / 180 | 60.0 |
| Conservatory | 8.50 ms | 9.77 ms | 0 / 180 | 60.0 |

We separately changed the wind, bass and object positions over six seconds per simulation. After initialization, both stayed under 16.67 ms of GPU time across those scripted runs. The first Stillwater frame took 34.4 ms. First-use shader work and other apps can interrupt playback. Test your own graph in **Timing & quality** on the machine you plan to use.

### A longer run

We left each simulation playing for a minute and read 19 windows of 180 frames, roughly 3.3 seconds apart. The last two columns show the typical and slowest windows, in editor submissions per second. A frame can start late even when the GPU draws it quickly.

| Scene | Other work | GPU samples over 16.67 ms | Median | Lowest |
| --- | --- | ---: | ---: | ---: |
| Stillwater | Playback | 0 / 3,420 | 60.0 | 59.4 |
| Sirocco | Build alongside playback¹ | 12 / 3,420 | 60.0 | 45.7 |
| Sirocco | Playback | 0 / 3,420 | 60.0 | 59.3 |

¹ Blood builds and tests ran during the end of the first cloth run. Sirocco also uses CPU load to drive its wind. We ran it again with no build or test suite running. These are examples of conditions on one Mac. The frequency of display refreshes and the cost of other boards will vary.

The regression suite compares 30, 60 and 120 Hz simulation inputs, resets, pinned points, contact, damping, hidden branches, shared Outputs and undo. We opened 48 earlier files in Preview 20 and Preview 21 and compared their RGBA pixels at 0 and 1.5 seconds through MCP. All 96 pairs matched.
