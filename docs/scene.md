# Working in the picture

Try [Viaduct](../examples/modeling/Viaduct.vessel) to edit a path, [Overtime](../examples/modeling/Overtime.vessel) to blend clips, or [Kiln](reference/Kiln.vessel) to play a light with bass. Each file embeds everything it needs. The [12-second walkthrough](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Edit-Output.mp4) uses simulated input and is silent.

To move an object that affects its surroundings, open [Stillwater](../examples/modeling/Stillwater.vessel), press **E** and drag the glowing ball. A single Transform moves the ball, the light and the wake. Try [Gilt](../examples/modeling/Gilt.vessel) to steer a field with the same handle. [Build these interactions](preview-21.md)

## Redirect the train

[![Viaduct in Edit with the track handles, tool strip and the first five pinned controls.](edit-output.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Edit-Output.mp4)

1. Open **Examples → Modelling → Viaduct**. Start with **Audio → Test bands** for a silent test, or play a song and choose **System audio**. The gallery hover uses simulated sound. The open board follows your chosen input.
2. Click **Edit** on Output, or press **E**. Drag **Forest** down to thin the trees. Click the label above **Height**, enter **400** and press Return. The temporary edit camera looks down a little so you can see the track.
3. Drag a white circle to bend the track. The diamonds move the endpoints. Each endpoint brings its tangent along unless you hold **Option** as you start dragging. Grab a coloured axis to change one coordinate, such as green for elevation.
4. Try **⌘Z** and **⇧⌘Z**. A drag counts as one edit. **Esc** during the drag cancels it. **Done** or **E** hides the controls and restores the original camera. If Vessel enlarged the picture for you, it returns to the same place on the board.

**Lighting and mist.** Page through the strip to reach **Lanterns**, **Mist** and **Bass**. For a different finish on the same track, open [Cartoon Viaduct](../examples/modeling/Cartoon%20Viaduct.vessel) and click **Look** in Edit. Drag across the ticks for a specific finish. [See how each look is made.](stylization.md)

**Why the cars dance.** Each carriage samples the spectrum at its current position on the route. Two transforms put the origin at the wheel line for Stretch and put it back afterwards. The wheels stay on the rails while the body rises. The train keeps travelling in silence. **Speed**, **Height** and **Sensitivity** live on Express. The original setting of 908% exaggerates the peaks. Try **Height at 400%** for loud tracks to keep the roofs in frame. Try pausing the train with Speed at zero so you can watch one car respond to a particular part of the music.

## One editing view

- **Output card** · Press **E** or click **Edit**. If the card is small, folded, partly offscreen or set as the canvas background, Vessel borrows the whole window and returns you to the board when you finish.
- **Present** · Press **F** on the board, then **E**, or hover in the upper right and click **Edit**. Finishing an edit leaves you in Present. Press **F** again to return to the board.
- **Pop out** · Press **⇧⌘P**, then **E**. Try this with the picture on a second display. Use **F** in that window to toggle Fit and Fill. The two windows share a board and undo history.

To add a slider, select one node with a value on the board and click **Pin control** in the bottom toolbar. Pinning a **Control** node lets you name one slider and wire it to several inputs. Click the pin again to remove it.

The strip shows the board’s pinned values, including labels from folded groups. Use the arrows for more controls or drag the dotted grip to move the strip. Press **E** again or click **Done** when finished. On narrow windows **×** closes the strip. **⌘I** still works, as does **Tab** in Present.

On a controls-only board such as [Cumulus](../examples/Cumulus.vessel), **E** shows the sliders. The usual camera gestures still change the composition. With 3D handles visible, looking around is temporary. The original camera returns when you finish.

[Lock framing](outputs.md#lock-framing) holds the view even in Edit. You can still select and drag visible handles or adjust pinned values. To reach a handle outside the frame, unlock on the Output card first.

## Move a part

Output follows the cables back to the visible scene, including parts inside folded groups. Select a target on the board before entering Edit, click a visible solid, or use **[** and **]** to cycle. Click the target name to bring it into view. On a curve the Start and End buttons switch between each endpoint and its handle.

| Gesture in Edit | What changes |
| --- | --- |
| **G** Move | Drag the centre or one axis. |
| **R** Turn | Drag a coloured ring to rotate around that axis. |
| **S** Size | Drag the scale handle to resize uniformly. |
| Drag empty space | Orbit the temporary view. Shift-drag pans it. Scroll or pinch to zoom. |
| **⌘Z** / **⇧⌘Z** | Undo / redo the graph change. |

The first drag of a solid without a transform inserts **Transform Geometry** on that branch. Existing transforms are edited in place. Put a transform before Join Geometry to move one part or after it to move the assembly. Instances travel as a collection. The three coloured axes correspond to X, Y and Z. A connected coordinate remains under the control of its cable.

Handles follow the active Output. You can move Bézier Segment controls, solids and lights. Mesh vertices, individual instances and skeletons still use the graph. A screen warp such as Lens Distortion, Kaleidoscope or Fluted Glass can make a handle's position ambiguous. Bypass the effect to edit that branch, then reconnect it.

## Blend two animations

![The same robot at low, medium and high simulated CPU load.](overtime.png)

Open **Examples → Modelling → Overtime**. Change the first Animation Clip from **Standby** to **Hello**. The robot waves while the computer is idle. As CPU usage rises, Smooth eases the transition to **Overworked**. A separate Shape Key lowers the eyelids. Try **Power down** on the second clip. To explore the full range by hand, replace Smooth's connection to Blend with a Control and set the Blend amount to 100%.

### Bring your own files

1. On a blank board, press **⌘O** and open a self-contained binary glTF 2.0 file. Try [Courier.glb](../examples/assets/Courier.glb). Vessel wires the mesh to Render and Output, with Animation Clip and Apply Animation if the file has motion. On an occupied board it adds the source and keeps your existing Output.
2. Add **Animation Clip**. Its source menu lists embedded files with animation. Reuse the same file to select another take or choose **Import another GLB…**. Try [Shift.glb](../examples/assets/Shift.glb). This one contains animation only, with the rig nodes in a different order.
3. Feed the two clips to **Motion A** and **Motion B** on **Blend Animations**. Connect its output to **Animation** on **Apply Animation**. Keep the 3D Model connected to the other input. Use the Blend slider or plug in a signal. Match strides with **Speed** and align foot contact with **Phase**.
4. Add **Pose Bone** after Apply Animation to adjust a joint in local degrees. Choose a joint by name. Add **Shape Key** to change one morph weight by name. These controls can each have their own driver. Place any material override and object transform after the pose controls.
5. Save a copy with **⇧⌘S**. Only the embedded files travel with the board. Anyone you send it to can extract those assets, so share files you have permission to distribute.

| Playback | Use it for |
| --- | --- |
| Loop | Repeat a walk. A signal at Speed changes the rate of travel without jumping to a different instant. |
| Once | Play to the end and hold. Select another take to start it. Negative speed runs backwards. |
| Ping-pong | Move back and forth along one take. |
| Scrub | Let Phase control the pose directly. Leave the Phase offset at 0% and wire in a Control to open a door or flex a wing. |

A blend works between poses. An empty side is the rest pose. Chain blends for three or more takes. For unrelated actions, chain **Apply Animation** instead. Each layer affects only the translation, rotation, scale or morph channels it keys. A head turn can ride on top of a walk if the second clip leaves the legs unkeyed.

For a separate animation file, export the same rig with unique matching names, the same parent chain and the same rest transforms. Preserve the names and order of animated shape keys. Mesh topology and joint index order can differ. A clip from an unrelated skeleton needs retargeting in the authoring tool before export.

## Light a scene

![The directional light handle in Overtime. The arrow points at the lit side of the model.](aim-light.jpg)

Keep **Render → Lights** empty to retain the built-in studio. To build your own, start with **World → Point Light → Directional Light → Render**. Connect to **Lights**, alongside Geometry and Camera. You can use any subset. Share a chain across Render nodes or give each layer its own lighting before compositing.

- **World** provides ambient colour. Click **Load HDR…** and try [Afterglow.hdr](../examples/assets/Afterglow.hdr). Turn **Rotation** and look for the reflection on the visor. **Background** controls how much sky appears behind the model. At zero the environment still lights the surface.
- **Point Light** has a position. Bring it close for a bright local patch. Radius softens the centre. Drive intensity or any position coordinate with a signal.
- **Directional Light** has an aim. Set Azimuth and Elevation, or drag its marker in Edit. Up to eight lamps can feed a Render. The last directional light in that chain can cast a shadow. Set **Shadows** and **Softness** under **Lights ↗** on Render. Point lights currently cast no shadows.

Switch on **Edit** and click a light, or cycle to it. Choose **Move** or **Aim** and drag. **Power** changes its strength. These lights shade solid 3D surfaces, including imported models. Volumes and sprites keep their own shaders. Use [materials](materials.md) for the finish and add Glare or Grain after Render.

![The point light inside Kiln turns orange with bass. The blue key stays on.](kiln.png)

[Kiln](reference/Kiln.vessel) uses two point lights, a directional key and a World. Only one lamp follows bass. Ask an agent for the **lighting** lesson to rebuild the board, or **animation** for a remix of Overtime. The [MCP guide](mcp.md#light-a-surface-or-animate-an-imported-model) lists the file operations.

## File support

| Part | Supported in this preview |
| --- | --- |
| Model | Embedded **.glb** 2.0 with triangles, strips or fans. Up to 262,144 vertices, 2,048 nodes and 128 clips per GLB. No external URLs, sidecar files, required extensions, Draco or meshopt compression. |
| Motion | Node animation, up to eight joint weights per vertex, position and normal morphs, step, linear and cubic spline interpolation. Bake constraints into animation tracks before export. |
| Appearance | Vertex colours, embedded PNG or JPEG base colour maps on UV0 or UV1, metallic and roughness factors, emissive colour and cutouts. Up to eight colour maps totalling 16 MP per file. Blended transparency uses a cutout approximation. Other texture channels can be authored in Vessel. |
| Environment | Equirectangular Radiance RGBE **.hdr**, up to 8 MP. Use a 2∶1 latitude/longitude panorama. EXR needs conversion. |
| Board | Up to 16 MiB of GLB and HDR data together, 64 embedded assets and a 32 MiB project. Very dense expanded meshes and textures can hit the memory budget first. Use a smaller proxy while designing if needed. |

The sample assets in [examples/assets](../examples/assets/) were created for Vessel and are covered by the project's MIT licence. Implementation references include the [Khronos glTF 2.0 specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), [skinning tutorial](https://github.khronos.org/glTF-Tutorials/gltfTutorial/gltfTutorial_020_Skins.html), [Radiance file formats](https://radsite.lbl.gov/radiance/refer/filefmts.pdf) and [Filament's image-based lighting notes](https://google.github.io/filament/Filament.html).
