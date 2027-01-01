# Materials that follow the mesh

For a painted material try [Brush Strokes, Cel Shade and Hull Outline](stylization.md). Use the same field for both pigment and raised paint.

To change what a material reflects, connect a **World** to **Render → Lights**. Load a Radiance HDR panorama on World, then turn Rotation. Both the model and the light can move independently. [Try a lighting setup](scene.md#light-a-scene).

![Armillary, a patinated copper globe suspended inside brass rings over a star field](armillary.png)

Open [Armillary](../examples/modeling/Armillary.vessel) in Vessel. Drag **Patina** in the Verdigris group to see the underlying metal. Turn on **Audio → Test bands** and watch the inner hoop turn with the low end. Open the group to see how three small, tileable PNGs make one surface. The maps are original procedural artwork embedded in the board.

## Pick a surface

- **One colour per instance** · Feed a field through Colour Ramp to Set Material. A row of beads can change from cool to warm along its length.
- **A pattern across a surface** · Try Noise Texture → Colour Ramp → Surface Texture → Set Material. Pick Object space for a pattern that travels with an object. Connect a Height field to Bump after the material for relief under moving light.
- **A material with several properties** · Try PBR Texture. A patina can be green, matte and slightly raised in the same places. Combine downloaded or hand-painted PNG maps with procedural fields or live signals. A completely procedural material works too.

## Build a copper sphere

1. Connect Ico Sphere → Set Material → Render → Output. Increase the subdivisions until the outline is smooth. Give the material a warm colour and set its metalness high.
2. Connect **PBR Texture → Surface** to **Set Material → Colour**. Leave the geometry cable in place. Adjust the light on Render to get a clear highlight.
3. Feed a 3D Voronoi or Noise Texture into Colour Ramp. Pick a deep blue-green and a light copper, then feed the ramp into **Base colour**. Reuse the noise in **Roughness** to break up the reflection. Invert it in **Metallic** for dull, oxidised islands on polished metal.
4. To use maps, add an **Image** for each PNG and connect it as shown below. All the images share one scale. Keep a highlight in view as you adjust the normal Image's opacity. Try **Bass → Smooth → Control → Opacity** on a map so a beat reveals more of the material. Set a resting value on Control for silence.

### Sockets

| Lane | PBR Texture input | How it works |
| --- | --- | --- |
| 0 | Base colour | An sRGB Image, Colour Ramp, scalar field or signal. |
| 1 | Roughness | A linear Image, field or signal. Higher values broaden the highlight. In ORM mode connect the packed Image here. |
| 2 | Scale | Repeats per object unit. The stored value 100 gives one repeat. Drive it with a signal. |
| 3 | Metallic | A linear Image, field or signal. White is metal. This input overrides the packed blue channel. |
| 4 | Normal | A tangent-space normal Image. A neutral pixel is RGB (128, 128, 255). Choose DX if raised features look indented. |

**Separate** uses red for each grayscale map. **ORM** reads occlusion from red, roughness from green and metallic from blue. The **DX** variants reverse the normal map's green channel. Unconnected properties inherit Set Material. Image opacity sets the influence of the map. Pixel sampling keeps hard texel edges. Use seamless maps because the image repeats.

### What the renderer does

Vessel projects along three local axes and blends the samples using the surface normal. This [triplanar approach](https://catlikecoding.com/unity/tutorials/advanced-rendering/triplanar-mapping/) avoids a UV unwrap on generated meshes. A logo or a face that needs exact UV placement will distort near transitions. Normal maps alter lighting only. For a change of silhouette, move vertices.

The Metal fragment shader uses a GGX specular lobe, Smith visibility and Schlick Fresnel, with a studio lighting approximation for indirect reflections. It samples in linear light. The [Filament material model](https://google.github.io/filament/main/filament.html) explains the shading terms. The packed channels follow the [glTF metallic-roughness convention](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#pbrmetallicroughness). This node works on mesh surfaces. It does not load glTF files, bake UVs, trace reflections or cut holes with the PNG alpha channel.

Vessel keeps the maps in the saved board. The per-PNG limits are 4 MiB, 8,388,608 pixels and 8,192 pixels per side. All encoded artwork together must fit in 8 MiB. One Output can use up to 33,554,432 material-map pixels, counting a reused image once per colour space. A 512 × 512 or 1024 × 1024 tile usually leaves room for several materials.

For MCP, use `set_artwork` on each Image and wire the resulting IDs. PBR Texture's `detail` is 0 for Separate, 1 for ORM, 2 for Separate DX or 3 for ORM DX. Its output goes to lane 1 on Set Material. Keep map bytes out of prompts and use a local script for large data. Preview the board and the output with identical light and camera before and after changing a channel.
