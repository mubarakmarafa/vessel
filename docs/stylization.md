# Draw the railway six ways

[![Cel, Comic and Gouache above Pencil, Poster and Dusk.](studies/viaduct-looks.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Cartoon-Viaduct.mp4)

Open **Examples → Modelling → [Cartoon Viaduct](../examples/modeling/Cartoon%20Viaduct.vessel)**. Press **E** and click **Look** to advance. Drag the slider for a particular finish. Try **Audio → Test bands**, then bend the track, change looks and watch the same carriages follow the curve. Undo steps through your edits.

[Watch the switch](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Cartoon-Viaduct.mp4) · [Edit the track](scene.md#redirect-the-train) · [Open the original](../examples/modeling/Viaduct.vessel)

## Follow the ink

| Look | Try this |
| --- | --- |
| 1 · Cel | Open **Three renders**. Reduce the first **Cel Shade** to two bands and pull **Hull Outline** wider. The far trees still have crisp contours. |
| 2 · Comic | In **Comic**, turn down **Crosshatch** to see the plain shadows. **Halftone** prints white dots on the roof highlights. Move **Chromatic Focus** to change which part of the train stays sharp. |
| 3 · Gouache | In **Three renders**, rotate **Brush Strokes**. A subtle **Bump** breaks the light on the mesh. **Painterly** in the Gouache group softens the mist and foliage. |
| 4 · Pencil | Open **Pencil**. Shift the midpoint of **Gradient Map** to change how much of the paper shows through. **Ink Outline** and **Crosshatch** draw over it. |
| 5 · Poster | Open **Poster** and change the middle colour of the red print. The plate edges separate away from the focal plane. |
| 6 · Dusk | Return to the original lighting. **Lanterns** sets how strongly the lights follow the music. Turn down **Mist** to see the arches clearly. |

[![The six print branches meet at the Look group before Output.](studies/cartoon-viaduct-board.png)](../examples/modeling/Cartoon%20Viaduct.vessel)

One railway feeds three Render nodes. Cel and Comic share one. Gouache adds surface relief before joining the mist. Pencil, Poster and Dusk use the original lighting pass. **Look** contains a pinned Switcher. Only the selected branch renders. Connecting a selector signal gives it control of that choice. Disconnect it and return the Switcher to manual to use the heading again.

## Make a smaller study

[![A peach planet with broken brush marks, a violet ring and a gold moon.](reference/Sorbet.png)](reference/Sorbet.vessel)

Open [Sorbet](reference/Sorbet.vessel) with **⌘O** or ask an agent to build it on an empty board with [the stylization guide](mcp.md#paint-a-spinning-planet). Press **E** to adjust Scale, Moon, Cel, Width and Dots. The moon swells with bass and stays visible in silence.

**Paint that follows the object**

1. Add an **Ico Sphere** and **Set Material**.
2. Wire **Brush Strokes → Colour Ramp → Surface Texture → Set Material**. Use the Colour input on the material. Set Surface Texture to **Object**. A change to Angle turns the dabs. An unconnected Phase keeps them fixed on the turning sphere.
3. Try **Bump** after the material with the same Brush Strokes feeding Height. Raise Strength slowly. This changes highlights while the underlying geometry stays put.
4. Add **Cel Shade → Hull Outline → Render**. Pick a violet shadow and a darker line. Width is in pixels on the card. For agents the stored value uses tenths of a pixel.

**Print on the finished picture**

- **Ink Outline** uses contrast and, when available, depth. Try it just after Render to catch overlaps. Place Backdrop later for blank paper.
- **Halftone** and **Crosshatch** are screens. The picture moves under the dots and lines. Increase spacing for a smaller preview.
- **Painterly** steers short brush marks along edges. Raise Radius for larger dabs. Follow with a light Ink Outline to recover details.
- **Gradient Map** replaces tones with two or three inks. Use the middle swatch for a second hue and Midpoint to move the transition.
- **Chromatic Focus** shifts red and blue to opposite sides of the green image. The sign changes across the focus plane. Set Shift to zero to bypass. Use a geometry Render branch before a warp or Composite so each pixel still has the right depth.

## Choose an outline

**Hull Outline** draws a second, expanded shell with front faces culled. It follows the mesh through transforms, deformation and camera changes. Use on closed surfaces with consistent normals. Hard seams, open sheets and alpha cutouts can leave gaps or reveal a solid silhouette. For these, try **Ink Outline**. The shell spends additional vertices, so compare GPU timing with Width at zero on dense meshes. Combine a thin hull with restrained ink to retain small details.

The [Metal shell](../cel_shader.blood) uses [front-facing winding](https://developer.apple.com/documentation/metal/mtlrendercommandencoder/setfrontfacing%28_%3A%29). The [print passes](../print_shader.blood) take inspiration from [Real-Time Hatching](https://gfx.cs.princeton.edu/pubs/Praun_2001_RH/index.php) and [anisotropic Kuwahara filtering](https://diglib.eg.org/items/9865e5fe-3d23-470e-8cf6-e571bebafb9b). Vessel uses its own procedural screens, four overlapping brush regions and a separate [surface field](../brush_strokes.blood). The comparison uses one simulated audio snapshot for all six images.
