# Moving models

Open **Examples → Modelling** in Vessel. Hover over a scene to see it move and click to edit a copy. Press **E** to show live controls and edit the scene directly in Output. You can also download an individual board below and open it with **⌘O**. Each file contains its geometry, groups, notes and any source artwork.

[Motion studies · 32 seconds](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.21/Motion-Studies.mp4) · [Make a wake or catch the wind](../../docs/preview-21.md) · [Watch Viaduct and Overtime](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.18/Live-Edit.mp4) · [Watch the 28-second reel](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.17/Moving-Models.mp4) · [Follow the construction notes](../../docs/procedural-modeling.md) · [Remix with an agent](../../docs/mcp.md)

[**Gilt**](Gilt.vessel) opens a stone shell over gold. Press **⌘P** to freeze the orbit, then **E**. Drag the centre of the small ringed planet. **Radius** changes how far it reaches. **Progress** at zero returns every piece to its original pose. Open *Gilding* to change the finishes independently. The embedded geometry adapts Rico Cilliers’ [Marble Bust 01](https://polyhaven.com/a/marble_bust_01) ([CC0](https://polyhaven.com/license)) with Vessel materials and an original studio panorama.

[**Lacquer**](Lacquer.vessel) grows a portrait out of a moving tide of pigment. Unplug **Progress** from **Liquid Surface** to place the tide by hand. Change the colour of the glaze on the node, or open *Porcelain* to adjust the grain and the stone underneath. Try another closed, evenly triangulated GLB with up to 65,536 faces. The portrait uses the same CC0 geometry as *Gilt* with a separate studio panorama.

[**Anthesis**](Anthesis.vessel) opens an original hibiscus and follows the pollen into a close-up. Disconnect the slow LFO from **Bloom** to scrub the whole shot by hand. **Motion Trace** follows vertices after both shape keys, checks that the camera can still see them and draws their IDs and image coordinates. Turn *Labels* down for a quieter view. Try *Image* on a flat illustration. *Fast* shading on the opaque model shares lighting across each pixel while retaining antialiased edges.

[**Stillwater**](Stillwater.vessel) ties the wake of a floating lantern to its light. Press **E** and drag the sphere. Reduce **Rain** to zero, choose system audio and watch the bass send out rings. Raise **Strike** for stronger impacts.

[**Sirocco**](Sirocco.vessel) turns CPU activity into wind. Press **E** and move the hidden sphere to push the cloth from behind. Change **Pins** to **Left** for a flag. Open **Silk print** and replace the image with your own.

[**Conservatory**](Conservatory.vessel) turns the free space on your Mac into a pose. Drag Free Space from 20% to 5% to see the heads bow. The plant, including the pollen and petal veins, is an original embedded model. [Try the signal and clip controls](../../docs/reactivity.md#let-a-plant-show-how-much-storage-is-free).

| [Viaduct](Viaduct.vessel) | [Hawser](Hawser.vessel) |
| --- | --- |
| [![A red train on a stone bridge](../../docs/studies/Viaduct.png)](Viaduct.vessel) | [![A braided rope with brass end fittings](../../docs/studies/Hawser.png)](Hawser.vessel) |
| Choose **Audio → System audio** and adjust **Express → Height**. Each carriage reads the frequencies at its place on the track. Press **E** and drag a white handle to reshape the route. | Turn **Twist** down, then pull a handle forward in Z. Trace a ply back to the guide. A second offset winds the fine fibres around it. The brass collars follow the ends. |
| **[Daisybank](Daisybank.vessel)** | **[Equinox](Equinox.vessel)** |
| [![Windblown pink daisies and long grass](../../docs/studies/Daisybank.png)](Daisybank.vessel) | [![An autumn tree on a floating island](../../docs/studies/Equinox.png)](Equinox.vessel) |
| Start with **Wind** at zero and drag **Relief**. The terrain and the points for the flowers share one surface. Bring the wind back to watch the tips bend while the roots stay planted. | Lower **Leaf size** to zero to reveal the branch structure. Follow a twig down to the trunk. Restore the leaves and scrub **Season** to move the whole canopy from green to gold. |
| **[Headland](Headland.vessel)** | **[Armillary](Armillary.vessel)** |
| [![A red and white lighthouse by the sea](../../docs/studies/Headland.png)](Headland.vessel) | [![A copper astronomical instrument with blue-green patina](../../docs/armillary.png)](Armillary.vessel) |
| Raise **Tower**. Watch the lantern and windows move together. Try **Tide** and **Flight** separately, then find the wing inside the flying flock. | Slide **Patina** in Verdigris to uncover the copper. Use **Audio → Test bands** to move the hoop. Open Verdigris to inspect the three embedded [material maps](../../docs/materials.md). |

## [Cartoon Viaduct](Cartoon%20Viaduct.vessel)

[![Cel, Comic, Gouache, Pencil, Poster and Dusk on the same track.](../../docs/studies/viaduct-looks.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Cartoon-Viaduct.mp4)

Press **E** and click **Look**. Drag its slider to select a finish directly. Move a white handle, then switch back to Dusk. The track stays where you put it. [Explore the graph and the smaller Sorbet example.](../../docs/stylization.md)

## [Overtime](Overtime.vessel)

[![The same robot standing upright, starting to tire and slumping over as simulated CPU load increases.](../../docs/overtime.png)](Overtime.vessel)

Try swapping **Standby** for **Hello** on the first Animation Clip. CPU Load changes how much of the second clip you see. Both files and the studio are embedded. To build your own, start with [Courier.glb](../assets/Courier.glb), import [Shift.glb](../assets/Shift.glb) on a second Animation Clip and choose [Afterglow.hdr](../assets/Afterglow.hdr) on World. [Follow the steps](../../docs/scene.md).

## Build a smaller one

- **Lights** · In [Kiln](../../docs/reference/Kiln.vessel) a second Point Light turns up with the bass. Open Lighting and change the colour. Press **E** to move the source in the picture.

- **Cross sections** · [This I-beam](../../docs/profiles/beam.vessel) has only six nodes. Pull the second cable from Curve Tube to see the round tube underneath. Replace the [SVG outline](../../docs/profiles/beam.svg) to change the beam without bending the guide.
- **Instancing** · [Glacier](../../docs/reference/Glacier.vessel) is a single metal fin repeated 90 times. Try Step roll at 4° for one full twist. An agent can [assemble this example from the built-in guide](../../docs/mcp.md#build-a-kinetic-ring).

Use **⌘F** to search inside folded groups. **⌘2** frames a selection and **⌘0** returns to the whole board. **⌘Z** undoes the last edit.
